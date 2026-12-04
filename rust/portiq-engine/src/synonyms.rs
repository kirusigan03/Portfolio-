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
    "position",
    "positions",
    "internship",
    "internships",
    "experience",
    "projects",
    "project",
    "portfolio",
    "skills",
    "yourself",
    "background",
    "career",
    "objectives",
    "opportunities",
    "devops",
    "frontend",
    "backend",
    "database",
    "databases",
    "challenges",
    "strengths",
    "assistant",
    "applying",
    "preferred",
];

/// Maps known aliases, short typos, informal shorthand, compound spellings, and abbreviations to canonical tokens.
pub fn map_synonym(token: &str) -> Option<&'static str> {
    match token {
        "tel" => Some("tell"),
        "wat" | "wht" => Some("what"),
        "u" | "ya" => Some("you"),
        "r" => Some("are"),
        "plz" | "pls" => Some("please"),
        "posiston" | "positon" | "postion" => Some("position"),
        "projet" | "projcts" | "proejct" => Some("project"),
        "certifcation" | "certficate" | "certficates" => Some("certifications"),
        "experiance" | "experince" => Some("experience"),
        "skils" => Some("skills"),
        "edcuation" => Some("education"),
        "intership" | "interships" => Some("internship"),
        "contribtion" => Some("contribution"),
        "architecure" => Some("architecture"),
        "devop" => Some("devops"),
        "resumee" => Some("cv"),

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
        "contributions" | "contributed" => Some("contribution"),
        "tech" | "technologies" | "stack" | "tools" => Some("skills"),
        "uni" | "uom" | "degree" | "gpa" | "modules" => Some("education"),
        "logistics" | "parcel" | "courier" => Some("swiftdrop"),
        "quiz" | "nio" | "selector" | "multiplayer" => Some("quizbattle"),
        "sports" | "football" => Some("scoreline"),
        "ecommerce" | "storefront" | "shop" => Some("techmart"),
        "ims" => Some("inventory"),
        "mail" | "email" | "phone" | "reach" => Some("contact"),
        "wasm" => Some("webassembly"),
        "broker" | "brokers" => Some("kafka"),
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
        ("rest api", "rest-api"),
        ("rest apis", "rest-api"),
        ("restful api", "rest-api"),
        ("message broker", "kafka"),
        ("message brokers", "kafka"),
        ("serani ai", "serani"),
        ("smart job", "smartjob"),
        ("tech mart", "techmart"),
        ("next gen", "nextgen"),
        ("farm 2 route", "farm2route"),
        ("inventory management", "inventory"),
        ("live demo", "demo"),
        ("source code", "github"),
        ("full stack", "full-stack"),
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
        if let Some(syn) = map_synonym(tok) {
            if matches!(
                tok.as_str(),
                "tel" | "posiston" | "positon" | "postion" | "projet" | "projcts"
                    | "proejct" | "certifcation" | "certficate" | "certficates"
                    | "experiance" | "experince" | "skils" | "edcuation"
                    | "intership" | "interships" | "contribtion" | "architecure"
                    | "devop" | "resumee" | "keyclock" | "keycloack"
                    | "kubernets" | "kubernetis"
            ) {
                corrections.push((tok.clone(), syn.to_string()));
                resolved.push(syn.to_string());
            } else {
                resolved.push(tok.clone());
                if syn != tok {
                    resolved.push(syn.to_string());
                }
            }
        } else if let Some(fuzzy) = fuzzy_match(tok, CANONICAL_VOCAB) {
            corrections.push((tok.clone(), fuzzy.to_string()));
            resolved.push(fuzzy.to_string());
            if let Some(syn) = map_synonym(fuzzy) {
                resolved.push(syn.to_string());
            }
        } else {
            resolved.push(tok.clone());
        }
    }

    for comp in expand_compounds(normalized_query) {
        resolved.push(comp);
    }

    (resolved, corrections)
}
