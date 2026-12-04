use crate::fuzzy::fuzzy_match;

const CANONICAL_VOCAB: &[&str] = &[
    "swiftdrop",
    "zentro",
    "techmart",
    "smartjob",
    "serani",
    "quizbattle",
    "scoreline",
    "nextgen",
    "inventory",
    "waypoint",
    "farm2route",
    "keycloak",
    "kubernetes",
    "postgresql",
    "mongodb",
    "chromadb",
    "langchain",
    "springboot",
    "microservices",
    "architecture",
    "contribution",
    "certifications",
    "certificate",
    "education",
    "university",
    "moratuwa",
    "webhooks",
    "webhook",
    "security",
    "authentication",
    "typescript",
    "javascript",
    "docker",
    "terraform",
    "github",
    "linkedin",
    "portiq",
    "kirusigan",
];

/// Maps known aliases, compound spellings, and abbreviations to canonical tokens.
pub fn map_synonym(token: &str) -> Option<&'static str> {
    match token {
        "zentro" | "swift" => Some("swiftdrop"),
        "postgres" | "psql" | "pg" => Some("postgresql"),
        "k8s" | "kubernets" | "kubernetis" => Some("kubernetes"),
        "keyclock" | "keycloack" => Some("keycloak"),
        "reactnative" => Some("react-native"),
        "nextjs" => Some("next.js"),
        "nodejs" => Some("node.js"),
        "expressjs" => Some("express.js"),
        "springboot" => Some("spring-boot"),
        "springcloud" => Some("spring-cloud"),
        "resume" | "cv" => Some("cv"),
        "certs" | "cert" | "certificates" | "credentials" => Some("certifications"),
        "repo" | "repository" | "source" | "code" => Some("github"),
        "live" | "deployed" | "website" => Some("demo"),
        "contributions" | "contributed" | "built" | "role" => Some("contribution"),
        "tech" | "technologies" | "stack" | "tools" => Some("skills"),
        "uni" | "uom" | "degree" | "gpa" | "modules" => Some("education"),
        "logistics" | "parcel" | "courier" | "delivery" => Some("swiftdrop"),
        "recruitment" | "hiring" | "job" | "jobs" => Some("smartjob"),
        "quiz" | "nio" | "selector" | "multiplayer" | "networking" => Some("quizbattle"),
        "sports" | "football" | "mobile" => Some("scoreline"),
        "ecommerce" | "storefront" | "shop" => Some("techmart"),
        "assistant" | "chatbot" => Some("serani"),
        "ims" => Some("inventory"),
        "mail" | "email" | "phone" | "reach" => Some("contact"),
        _ => None,
    }
}

/// Expands multi-word compound phrases before token-level matching.
pub fn expand_compounds(normalized_query: &str) -> Vec<String> {
    let mut extras = Vec::new();
    let patterns: &[(&str, &str)] = &[
        ("swift drop", "swiftdrop"),
        ("quiz battle", "quizbattle"),
        ("react native", "react-native"),
        ("spring boot", "spring-boot"),
        ("spring cloud", "spring-cloud"),
        ("spring security", "spring-security"),
        ("github actions", "github-actions"),
        ("docker compose", "docker-compose"),
        ("java nio", "java-nio"),
        ("api gateway", "api-gateway"),
        ("serani ai", "serani"),
        ("smart job", "smartjob"),
        ("tech mart", "techmart"),
        ("next gen", "nextgen"),
        ("borrow hub", "borrowhub"),
        ("farm 2 route", "farm2route"),
        ("inventory management", "inventory"),
        ("live demo", "demo"),
        ("source code", "github"),
    ];
    for &(phrase, canonical) in patterns {
        if normalized_query.contains(phrase) {
            extras.push(canonical.to_string());
        }
    }
    extras
}

/// Resolves synonyms and Levenshtein spelling mistakes, returning expanded tokens and corrections.
pub fn resolve_tokens(tokens: &[String], normalized_query: &str) -> (Vec<String>, Vec<(String, String)>) {
    let mut resolved = Vec::with_capacity(tokens.len() + 4);
    let mut corrections = Vec::new();

    for tok in tokens {
        resolved.push(tok.clone());
        if let Some(syn) = map_synonym(tok) {
            if syn != tok {
                resolved.push(syn.to_string());
            }
        } else if let Some(fuzzy) = fuzzy_match(tok, CANONICAL_VOCAB) {
            corrections.push((tok.clone(), fuzzy.to_string()));
            resolved.push(fuzzy.to_string());
            if let Some(syn) = map_synonym(fuzzy) {
                resolved.push(syn.to_string());
            }
        }
    }

    for comp in expand_compounds(normalized_query) {
        resolved.push(comp);
    }

    (resolved, corrections)
}
