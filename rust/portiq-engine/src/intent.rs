use crate::types::{Intent, RecognizedEntities};

fn has_any(tokens: &[String], needles: &[&str]) -> bool {
    needles
        .iter()
        .any(|n| tokens.iter().any(|t| t == n))
}

fn contains_any(text: &str, phrases: &[&str]) -> bool {
    phrases.iter().any(|p| text.contains(p))
}

pub fn classify_intents(
    normalized_query: &str,
    tokens: &[String],
    entities: &RecognizedEntities,
) -> (Intent, Vec<Intent>) {
    let mut scores: Vec<(Intent, i32)> = Vec::new();

    let mut add = |intent: Intent, pts: i32| {
        if let Some(entry) = scores.iter_mut().find(|(i, _)| *i == intent) {
            entry.1 += pts;
        } else {
            scores.push((intent, pts));
        }
    };

    // Out-of-scope / non-portfolio action requests
    if contains_any(
        normalized_query,
        &[
            "write a ",
            "scrape ",
            "bank account",
            "weather",
            "world cup",
            "book me",
            "capital of",
            "restaurant",
            "quantum entanglement",
            "solve x",
        ],
    ) {
        return (Intent::Unknown, Vec::new());
    }

    // Greeting
    if tokens.len() <= 3
        && has_any(tokens, &["hi", "hello", "hey", "greetings", "morning", "afternoon", "evening"])
    {
        add(Intent::Greeting, 10);
    }

    // PortIQ explanation
    if has_any(tokens, &["portiq", "wasm", "webassembly"])
        || contains_any(normalized_query, &["how do you work", "how does portiq", "what are you"])
    {
        add(Intent::PortiqExplanation, 10);
    }

    // CV / Resume
    if has_any(tokens, &["cv", "resume"]) || contains_any(normalized_query, &["download cv", "your cv"]) {
        add(Intent::CvDownload, 10);
    }

    // Contact
    if has_any(tokens, &["contact", "email", "phone", "reach", "linkedin", "hire"]) {
        add(Intent::ContactInformation, 9);
    }

    // GitHub / Live Demo
    if has_any(tokens, &["github", "repo", "repository", "source"]) {
        add(Intent::GithubRepository, 10);
    }
    if has_any(tokens, &["demo", "live", "deployed", "website", "url"]) {
        add(Intent::LiveDemo, 10);
    }

    // Certifications
    if has_any(tokens, &["certifications", "certificate", "certified", "coursera", "sololearn"]) {
        add(Intent::Certifications, 10);
    }

    // Education
    if has_any(
        tokens,
        &[
            "education",
            "university",
            "moratuwa",
            "degree",
            "gpa",
            "modules",
            "college",
            "school",
            "study",
            "studying",
            "undergraduate",
            "coursework",
            "examination",
            "atchuvely",
        ],
    ) {
        add(Intent::Education, 10);
    }

    // Professional Introduction & Career
    if contains_any(
        normalized_query,
        &[
            "about yourself",
            "who is kirusigan",
            "who are you",
            "introduce",
            "background",
            "about kirusigan",
            "where is kirusigan",
            "based",
            "clubs",
            "hackathons",
        ],
    ) {
        add(Intent::ProfessionalIntroduction, 10);
    }
    if has_any(tokens, &["internship", "internships", "career", "objectives", "available", "looking", "role"])
        && entities.projects.is_empty()
    {
        add(Intent::CareerInterests, 9);
    }

    // Individual Contributions
    if has_any(tokens, &["contribution", "contributions", "contributed", "individual", "responsible"])
        || contains_any(normalized_query, &["your role", "your part", "did you build", "did you do"])
    {
        add(Intent::IndividualContribution, 10);
    }

    // Project Comparison
    if entities.projects.len() >= 2
        || has_any(tokens, &["compare", "comparison", "difference", "vs", "versus"])
    {
        add(Intent::ProjectComparison, 9);
    }

    // Architecture / Security / Testing / Challenges / Features
    if has_any(tokens, &["architecture", "design", "microservices", "nio", "selector", "kafka", "grpc", "rabbitmq"])
        || contains_any(normalized_query, &["how does", "how did you implement", "multiple clients"])
    {
        add(Intent::ProjectArchitecture, 8);
    }
    if has_any(tokens, &["security", "keycloak", "oauth", "jwt", "hmac", "auth", "authentication", "encryption"]) {
        add(Intent::SecurityImplementation, 8);
    }
    if has_any(tokens, &["testing", "test", "tests", "junit", "vitest", "jest", "validation"]) {
        add(Intent::TestingAndValidation, 8);
    }
    if has_any(tokens, &["challenge", "challenges", "problem", "hard", "difficult", "solved"]) {
        add(Intent::TechnicalChallenges, 8);
    }
    if has_any(tokens, &["feature", "features", "capabilities"]) {
        add(Intent::ProjectFeatures, 7);
    }

    // Tech stack vs Technical skills vs Technology-to-project lookup
    if contains_any(normalized_query, &["which projects", "what projects", "projects use", "projects using", "built with"])
        || (!entities.technologies.is_empty() && has_any(tokens, &["project", "projects", "which"]))
    {
        add(Intent::TechnologyToProjectLookup, 9);
    }

    if has_any(
        tokens,
        &[
            "skills",
            "languages",
            "technologies",
            "stack",
            "devops",
            "familiar",
            "experience",
            "learning",
            "database",
            "databases",
            "frameworks",
            "frontend",
            "backend",
        ],
    ) || (!entities.technologies.is_empty() && entities.projects.is_empty())
    {
        if !entities.projects.is_empty() {
            add(Intent::TechnologyStack, 8);
        } else {
            add(Intent::TechnicalSkills, 8);
        }
    }

    // Project Overview when a project is named or "projects" is asked
    if !entities.projects.is_empty() {
        add(Intent::ProjectOverview, 7);
    } else if has_any(tokens, &["project", "projects", "portfolio"]) {
        add(Intent::ProjectOverview, 7);
    }

    // Follow-up pronouns / short references
    if tokens.len() <= 5
        && entities.projects.is_empty()
        && has_any(tokens, &["more", "details", "stack", "github", "repo", "demo", "contribution", "architecture", "security", "that", "it"])
    {
        add(Intent::FollowUp, 4);
    }

    scores.sort_by(|a, b| b.1.cmp(&a.1));

    if scores.is_empty() {
        return (Intent::Unknown, Vec::new());
    }

    let primary = scores[0].0;
    let secondary = scores.iter().skip(1).take(2).map(|(i, _)| *i).collect();
    (primary, secondary)
}
