use crate::types::{Intent, RecognizedEntities};

fn has_any(tokens: &[String], needles: &[&str]) -> bool {
    needles
        .iter()
        .any(|n| tokens.iter().any(|t| t == n))
}

fn contains_any(text: &str, phrases: &[&str]) -> bool {
    phrases.iter().any(|p| text.contains(p))
}

/// Intelligent Query Routing Layer: classifies user queries into structured intents
/// before hybrid document ranking.
pub fn classify_intents(
    normalized_query: &str,
    tokens: &[String],
    entities: &RecognizedEntities,
) -> (Intent, Vec<Intent>) {
    // 1. Out-of-scope / non-portfolio action requests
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
            "stock price",
            "bitcoin",
            "recipe",
            "translate ",
        ],
    ) {
        return (Intent::Unknown, Vec::new());
    }

    // 2. Unprovided recruiter info (salary, exact start date, relocation, prior employment history)
    if entities.projects.is_empty()
        && contains_any(
            normalized_query,
            &[
                "salary",
                "stipend",
                "compensation",
                "how much pay",
                "expected pay",
                "relocate",
                "relocation",
                "start date",
                "when can you start",
                "availability date",
                "employment history",
                "previous employer",
                "previous company",
                "work history",
            ],
        )
    {
        return (Intent::UnprovidedInfo, Vec::new());
    }

    // 3. Greeting
    if tokens.len() <= 4
        && has_any(
            tokens,
            &["hi", "hello", "hey", "greetings", "morning", "afternoon", "evening"],
        )
        && entities.projects.is_empty()
        && entities.technologies.is_empty()
    {
        return (Intent::Greeting, Vec::new());
    }

    let mut scores: Vec<(Intent, i32)> = Vec::new();
    let mut add = |intent: Intent, pts: i32| {
        if let Some(entry) = scores.iter_mut().find(|(i, _)| *i == intent) {
            entry.1 += pts;
        } else {
            scores.push((intent, pts));
        }
    };

    // 4. Assistant Identity vs Technical PortIQ Explanation
    let asks_assistant_identity = contains_any(
        normalized_query,
        &[
            "what is your name",
            "what's your name",
            "your name",
            "who are you",
            "are you an ai",
            "are you ai",
            "are you a human",
            "are you human",
            "are you chatgpt",
            "are you an llm",
            "are you gpt",
            "who created you",
            "who made you",
            "who built you",
            "who developed you",
            "what is portiq",
        ],
    ) || normalized_query == "what are you"
        || normalized_query.starts_with("what are you ");
    if asks_assistant_identity && !contains_any(normalized_query, &["how does", "how do you work", "technology", "architecture", "rust", "wasm"]) {
        add(Intent::AssistantIdentity, 12);
    }

    if has_any(tokens, &["portiq", "webassembly"])
        || contains_any(
            normalized_query,
            &[
                "how do you work",
                "how does portiq",
                "what technology powers you",
                "visitor privacy",
                "why did you use rust",
                "portiq architecture",
            ],
        )
    {
        add(Intent::PortiqExplanation, 10);
    }

    // 5. Professional Introduction (Portfolio Owner)
    if (has_any(tokens, &["introduce", "background", "bio", "summary", "profile"])
        && entities.projects.is_empty()
        && !has_any(tokens, &["linkedin", "github"]))
        || contains_any(
            normalized_query,
            &[
                "about yourself",
                "who is kirusigan",
                "introduce yourself",
                "short introduction",
                "brief introduction",
                "portfolio owner",
                "about kirusigan",
                "tell me about him",
                "about him",
                "where is kirusigan",
                "where is he based",
                "clubs",
                "hackathons",
                "intecs",
            ],
        )
    {
        add(Intent::ProfessionalIntroduction, 12);
    }

    // 6. Career Objectives & Desired Roles
    if (has_any(
        tokens,
        &[
            "internship",
            "internships",
            "intern",
            "career",
            "objectives",
            "objective",
            "goals",
            "position",
            "positions",
            "preferred",
            "available",
            "hiring",
            "opportunities",
            "opportunity",
            "applying",
        ],
    ) || (has_any(tokens, &["job", "jobs", "role", "roles"])
        && has_any(
            tokens,
            &["want", "wants", "looking", "interested", "seeking", "applying", "preferred", "what", "which"],
        ))
        || contains_any(
            normalized_query,
            &[
                "what position",
                "what positions",
                "what job",
                "kind of job",
                "what role",
                "which role",
                "which roles",
                "preferred role",
                "preferred job",
                "career path",
                "job are you looking",
                "looking for",
                "kind of developer",
                "type of developer",
                "interested in devops",
                "interested in software",
                "do you want",
                "does he want",
                "he wants",
                "he want",
                "is he looking",
            ],
        )) && entities.projects.is_empty()
    {
        add(Intent::CareerInterests, 12);
    }

    // 7. Recruiter Strengths & Behavioral Questions
    if contains_any(
        normalized_query,
        &[
            "why should we hire",
            "why hire",
            "technical strengths",
            "your strengths",
            "worked in a team",
            "work in a team",
            "team collaboration",
            "teamwork",
            "most technically challenging",
            "most challenging project",
            "hardest project",
        ],
    ) {
        add(Intent::RecruiterStrengths, 11);
    }

    // 8. CV / Resume & Contact
    if has_any(tokens, &["cv"]) || contains_any(normalized_query, &["download cv", "your cv", "curriculum vitae"]) {
        add(Intent::CvDownload, 12);
    }
    if has_any(tokens, &["contact", "linkedin"])
        || contains_any(normalized_query, &["get in touch", "reach you", "email address", "phone number", "message you"])
    {
        add(Intent::ContactInformation, 12);
    }

    // 9. GitHub / Live Demo
    if has_any(tokens, &["github"]) || contains_any(normalized_query, &["repository", "source code", "repo"]) {
        add(Intent::GithubRepository, 10);
    }
    if has_any(tokens, &["demo"]) || contains_any(normalized_query, &["live demo", "deployed", "live url"]) {
        add(Intent::LiveDemo, 10);
    }

    // 10. Certifications & Education
    if has_any(tokens, &["certifications", "certificate", "certified", "coursera", "sololearn"])
        || ((has_any(tokens, &["aws", "python", "courses", "course", "issued"])
            || contains_any(normalized_query, &["web design"]))
            && has_any(tokens, &["certificate", "certifications", "certified", "course", "courses", "completed", "issued", "view", "show"]))
    {
        add(Intent::Certifications, 12);
    }
    if !normalized_query.contains("case study")
        && has_any(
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
                "results",
            ],
        )
    {
        add(Intent::Education, 11);
    }

    // 11. Individual Contributions
    if has_any(tokens, &["contribution", "contributions", "contributed", "individual", "responsible"])
        || contains_any(normalized_query, &["your role", "your part", "did you build", "did you do"])
    {
        add(Intent::IndividualContribution, 11);
    }

    // 12. Project Comparison
    if entities.projects.len() >= 2
        || has_any(tokens, &["compare", "comparison", "difference", "vs", "versus"])
        || (contains_any(normalized_query, &["communicate with", "integrate with", "connect with"])
            && !entities.projects.is_empty())
    {
        add(Intent::ProjectComparison, 10);
    }

    // 13. Architecture / Security / Testing / Challenges / Features
    if has_any(
        tokens,
        &["architecture", "design", "microservices", "nio", "selector", "kafka", "grpc", "rabbitmq", "webhooks", "webhook"],
    ) || contains_any(normalized_query, &["how does", "how did you implement", "multiple clients", "how do webhooks"])
    {
        add(Intent::ProjectArchitecture, 9);
    }
    if has_any(tokens, &["security", "keycloak", "oauth", "jwt", "hmac", "auth", "authentication", "encryption"]) {
        add(Intent::SecurityImplementation, 9);
    }
    if has_any(tokens, &["testing", "test", "tests", "junit", "vitest", "jest", "validation"]) {
        add(Intent::TestingAndValidation, 9);
    }
    if has_any(tokens, &["challenge", "challenges", "problem", "hard", "difficult", "solved"]) {
        add(Intent::TechnicalChallenges, 9);
    }
    if has_any(tokens, &["feature", "features", "capabilities"]) {
        add(Intent::ProjectFeatures, 8);
    }

    // 14. Technology/Category-to-Project Lookup
    if contains_any(
        normalized_query,
        &[
            "which projects",
            "what projects",
            "projects use",
            "projects using",
            "built with",
            "projects demonstrate",
            "demonstrate your",
            "relevant to software",
            "relevant to devops",
            "worked with cloud",
            "developed rest",
        ],
    ) || (!entities.technologies.is_empty() && has_any(tokens, &["project", "projects", "which"]))
        || (!entities.categories.is_empty() && has_any(tokens, &["project", "projects", "which"]))
    {
        add(Intent::TechnologyToProjectLookup, 10);
    }

    // 15. General Project Collection vs Specific Project Overview
    let asks_general_projects = entities.projects.is_empty()
        && entities.technologies.is_empty()
        && (has_any(tokens, &["projects", "project", "applications", "apps", "developed", "built"])
            || contains_any(
                normalized_query,
                &[
                    "your work",
                    "portfolio work",
                    "show me your work",
                    "show your work",
                    "what have you built",
                    "what have you developed",
                    "about your project",
                    "about your projects",
                    "list your projects",
                ],
            ));
    if asks_general_projects {
        add(Intent::ProjectCollection, 10);
    }

    // 16. Technical Skills vs Project Tech Stack
    if has_any(
        tokens,
        &["skills", "languages", "technologies", "stack", "familiar", "experience", "proficient", "databases", "database", "cloud", "devops"],
    ) || (!entities.technologies.is_empty() && entities.projects.is_empty())
        || (!entities.categories.is_empty() && entities.projects.is_empty())
    {
        if !entities.projects.is_empty() && has_any(tokens, &["stack", "technologies", "skills"]) {
            add(Intent::TechnologyStack, 9);
        } else {
            add(Intent::TechnicalSkills, 8);
        }
    }

    // 17. Fallback to ProjectOverview when a project entity is explicitly named
    if !entities.projects.is_empty() {
        add(Intent::ProjectOverview, 6);
    }

    // 18. Short follow-up phrasing without explicit entity ("what about security?", "tell me more", "what was your contribution?")
    if tokens.len() <= 5
        && entities.projects.is_empty()
        && contains_any(normalized_query, &["more", "details", "why did you", "how did it", "that project", "this project"])
    {
        add(Intent::FollowUp, 7);
    }

    if scores.is_empty() {
        return (Intent::Unknown, Vec::new());
    }

    scores.sort_by(|a, b| b.1.cmp(&a.1));
    let primary = scores[0].0;
    let secondary = scores
        .iter()
        .skip(1)
        .take(2)
        .filter(|(_, s)| *s >= 7)
        .map(|(i, _)| *i)
        .collect();

    (primary, secondary)
}
