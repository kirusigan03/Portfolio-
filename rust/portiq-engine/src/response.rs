use crate::knowledge::KnowledgeIndex;
use crate::types::{
    Intent, KnowledgeDocument, PortiqResponse, RecognizedEntities, ReferenceLink, ScoredDocument,
};

fn push_ref(refs: &mut Vec<ReferenceLink>, label: &str, url: &str, is_external: bool) {
    if url.is_empty() || refs.iter().any(|r| r.url == url) {
        return;
    }
    refs.push(ReferenceLink {
        label: label.to_string(),
        url: url.to_string(),
        is_external,
    });
}

fn format_project_name(slug: &str) -> &'static str {
    match slug {
        "swiftdrop" => "SwiftDrop (Zentro)",
        "techmart" => "TechMart",
        "smartjob" => "SmartJob",
        "serani-ai" => "Serani AI",
        "quizbattle-2" => "QuizBattle 2.0",
        "scoreline" => "Scoreline",
        "nextgen" => "NextGen",
        "inventory-management-system" => "Inventory Management System",
        "farm2route-waypoint" => "Farm2Route Waypoint",
        "portiq" => "PortIQ",
        _ => "Project",
    }
}

fn suggest_followups(intent: Intent, active_project: Option<&str>) -> Vec<String> {
    if let Some(slug) = active_project {
        if slug == "portiq" {
            return vec![
                "How does PortIQ work?".to_string(),
                "Why did you use Rust?".to_string(),
                "How is visitor privacy protected?".to_string(),
            ];
        }
        let name = format_project_name(slug);
        return match intent {
            Intent::IndividualContribution => vec![
                format!("What architecture does {name} use?"),
                format!("How was security implemented in {name}?"),
                format!("Show me the {name} GitHub repository"),
            ],
            Intent::ProjectArchitecture | Intent::TechnologyStack => vec![
                format!("What was your contribution to {name}?"),
                format!("How was security implemented in {name}?"),
                format!("Show me the {name} GitHub repository"),
            ],
            _ => vec![
                format!("What was your contribution to {name}?"),
                format!("Explain the architecture of {name}"),
                format!("Show me the {name} GitHub repository"),
            ],
        };
    }

    match intent {
        Intent::ProfessionalIntroduction | Intent::Greeting | Intent::AssistantIdentity => vec![
            "What are your technical skills?".to_string(),
            "What projects have you completed?".to_string(),
            "What internship roles are you interested in?".to_string(),
        ],
        Intent::CareerInterests | Intent::RecruiterStrengths => vec![
            "Which projects demonstrate your backend skills?".to_string(),
            "What DevOps experience do you have?".to_string(),
            "Can I download your CV?".to_string(),
        ],
        Intent::ProjectCollection => vec![
            "Tell me about SwiftDrop".to_string(),
            "How does QuizBattle handle multiple clients?".to_string(),
            "Which projects use React?".to_string(),
        ],
        Intent::TechnicalSkills | Intent::TechnologyToProjectLookup => vec![
            "Which projects use React?".to_string(),
            "What DevOps experience do you have?".to_string(),
            "Tell me about SwiftDrop".to_string(),
        ],
        Intent::Education | Intent::Certifications => vec![
            "What certifications have you completed?".to_string(),
            "Tell me about your projects".to_string(),
            "Can I download your CV?".to_string(),
        ],
        Intent::PortiqExplanation => vec![
            "Why did you use Rust?".to_string(),
            "How is visitor privacy protected?".to_string(),
            "Tell me about your other projects".to_string(),
        ],
        _ => vec![
            "Tell me about yourself".to_string(),
            "What projects have you completed?".to_string(),
            "Can I download your CV?".to_string(),
        ],
    }
}

fn collect_matching_projects<'a>(
    index: &'a KnowledgeIndex,
    needle: &str,
) -> Vec<&'a KnowledgeDocument> {
    let low = needle.to_ascii_lowercase();
    let category_terms: &[&str] = match low.as_str() {
        "frontend" => &["react", "next.js", "typescript", "tailwind", "redux", "html5", "css3", "javascript"],
        "backend" => &["spring boot", "node.js", "express.js", "fastapi", "java", "go"],
        "devops" => &["docker", "kubernetes", "terraform", "aws", "github actions", "nginx", "devops"],
        "databases" => &["postgresql", "mysql", "mongodb", "supabase", "chromadb"],
        _ => &[],
    };

    index
        .documents
        .iter()
        .filter(|d| {
            if d.category != "project-overview" {
                return false;
            }
            let content_low = d.content.to_ascii_lowercase();
            if !category_terms.is_empty() {
                return category_terms.iter().any(|term| {
                    d.related_entities.iter().any(|e| e.to_ascii_lowercase() == *term)
                        || d.keywords.iter().any(|k| k.to_ascii_lowercase().contains(term))
                        || content_low.contains(term)
                });
            }
            d.related_entities.iter().any(|e| e.to_ascii_lowercase() == low)
                || d.keywords.iter().any(|k| k.to_ascii_lowercase().contains(&low))
                || content_low.contains(&low)
        })
        .collect()
}

fn find_doc<'a>(index: &'a KnowledgeIndex, id: &str) -> Option<&'a KnowledgeDocument> {
    index.documents.iter().find(|d| d.id == id)
}

fn first_sentences(text: &str, max_sentences: usize) -> String {
    let mut out = String::new();
    let mut count = 0;
    for part in text.split(". ") {
        let trimmed = part.trim();
        if trimmed.is_empty() {
            continue;
        }
        if !out.is_empty() {
            out.push_str(". ");
        }
        out.push_str(trimmed.trim_end_matches('.'));
        count += 1;
        if count >= max_sentences {
            out.push('.');
            break;
        }
    }
    if !out.is_empty() && !out.ends_with('.') {
        out.push('.');
    }
    if out.is_empty() {
        text.to_string()
    } else {
        out
    }
}

pub fn build_response(
    index: &KnowledgeIndex,
    normalized_query: &str,
    primary_intent: Intent,
    secondary_intents: &[Intent],
    entities: &RecognizedEntities,
    ranked: &[ScoredDocument],
    confidence: f64,
    confidence_label: String,
    used_context: bool,
    active_project: Option<String>,
    active_technology: Option<String>,
    processing_ms: f64,
) -> PortiqResponse {
    let mut references = Vec::new();
    let correction_prefix = if !entities.corrected_terms.is_empty() {
        let corr: Vec<String> = entities
            .corrected_terms
            .iter()
            .map(|(orig, fixed)| format!("'{orig}' → '{fixed}'"))
            .collect();
        format!("(Interpreted {})\n\n", corr.join(", "))
    } else {
        String::new()
    };

    // 1. Greeting
    if matches!(primary_intent, Intent::Greeting) {
        return PortiqResponse {
            answer: "Hi! I'm PortIQ, Kirusigan's AI assistant. Ask me about his professional background, projects, technical skills, education, certifications, or internship interests.".to_string(),
            details: None,
            primary_intent,
            secondary_intents: secondary_intents.to_vec(),
            confidence,
            confidence_label,
            matched_projects: Vec::new(),
            matched_technologies: Vec::new(),
            references,
            follow_up_suggestions: suggest_followups(primary_intent, None),
            used_context: false,
            active_project,
            active_technology,
            processing_ms,
        };
    }

    // 2. Assistant Identity
    if matches!(primary_intent, Intent::AssistantIdentity) {
        push_ref(&mut references, "View PortIQ Project", "/projects/portiq", false);
        return PortiqResponse {
            answer: "I'm PortIQ, Kirusigan's AI assistant. I'm a client-side portfolio assistant created by Kirusigan Thevarasa (not a human or a generative LLM) to help visitors and recruiters explore his verified projects, technical skills, education, certifications, and career interests.".to_string(),
            details: find_doc(index, "portiq:about").map(|d| d.content.clone()),
            primary_intent,
            secondary_intents: secondary_intents.to_vec(),
            confidence,
            confidence_label,
            matched_projects: vec!["portiq".to_string()],
            matched_technologies: Vec::new(),
            references,
            follow_up_suggestions: suggest_followups(primary_intent, None),
            used_context: false,
            active_project,
            active_technology,
            processing_ms,
        };
    }

    // 3. Unprovided Recruiter Information
    if matches!(primary_intent, Intent::UnprovidedInfo) {
        push_ref(&mut references, "Contact Information", "/#contact", false);
        push_ref(&mut references, "Download CV", "/Kirusigan_Thevarasa_CV.pdf", true);
        let answer = if normalized_query.contains("salary")
            || normalized_query.contains("stipend")
            || normalized_query.contains("compensation")
            || normalized_query.contains("pay")
        {
            "Kirusigan hasn't specified his expected salary in his portfolio. You can contact him directly at tkirusigan@gmail.com to discuss that."
        } else {
            "Kirusigan hasn't specified that detail (such as exact start dates, relocation preferences, or prior formal employment history) in his portfolio. You can contact him directly at tkirusigan@gmail.com to discuss internship logistics."
        };
        return PortiqResponse {
            answer: answer.to_string(),
            details: None,
            primary_intent,
            secondary_intents: secondary_intents.to_vec(),
            confidence,
            confidence_label,
            matched_projects: Vec::new(),
            matched_technologies: Vec::new(),
            references,
            follow_up_suggestions: vec![
                "How can I contact you?".to_string(),
                "What position are you looking for?".to_string(),
                "Can I download your CV?".to_string(),
            ],
            used_context: false,
            active_project,
            active_technology,
            processing_ms,
        };
    }

    // 4. Low-confidence / Unknown / Clarification
    if confidence < 0.30 || ranked.is_empty() || matches!(primary_intent, Intent::Unknown) {
        let word_count = normalized_query.split_whitespace().count();
        let fallback_answer = if (normalized_query.contains("project")
            || normalized_query.contains("contribution")
            || normalized_query.contains("architecture"))
            && entities.projects.is_empty()
        {
            "Which project are you referring to? I can help you explore Kirusigan's portfolio projects."
        } else if word_count <= 2
            && !normalized_query.chars().all(|c| c.is_ascii_digit())
            && !normalized_query.contains("asdf")
        {
            "Are you asking about Kirusigan's career interests or his technical experience?"
        } else {
            "I'm here to help you explore Kirusigan's professional background. Would you like to know about his projects, technical skills or career interests?"
        };

        return PortiqResponse {
            answer: fallback_answer.to_string(),
            details: None,
            primary_intent: Intent::Unknown,
            secondary_intents: Vec::new(),
            confidence,
            confidence_label: "low".to_string(),
            matched_projects: entities.projects.clone(),
            matched_technologies: entities.technologies.clone(),
            references,
            follow_up_suggestions: vec![
                "Tell me about yourself".to_string(),
                "What projects have you completed?".to_string(),
                "What are your technical skills?".to_string(),
            ],
            used_context: false,
            active_project,
            active_technology,
            processing_ms,
        };
    }

    // 5. General Project Collection
    if matches!(primary_intent, Intent::ProjectCollection) {
        let project_docs: Vec<&KnowledgeDocument> = index
            .documents
            .iter()
            .filter(|d| d.category == "project-overview")
            .collect();
        let bullets: Vec<String> = project_docs
            .iter()
            .map(|d| {
                let name = d.title.replace(" — Overview & Features", "");
                let summary = first_sentences(&d.content, 1);
                format!("• {name}: {summary}")
            })
            .collect();
        push_ref(&mut references, "Explore All Projects", "/#projects", false);
        push_ref(&mut references, "View GitHub Profile", "https://github.com/kirusigan03", true);

        return PortiqResponse {
            answer: format!(
                "{correction_prefix}Kirusigan has {} verified engineering projects spanning full-stack web, microservices, mobile, networking, DevOps, and applied AI:\n\n{}\n\nAsk about any project by name for architecture or individual contributions.",
                project_docs.len(),
                bullets.join("\n")
            ),
            details: None,
            primary_intent,
            secondary_intents: secondary_intents.to_vec(),
            confidence,
            confidence_label,
            matched_projects: project_docs
                .iter()
                .filter_map(|d| d.related_entities.first().cloned())
                .collect(),
            matched_technologies: Vec::new(),
            references,
            follow_up_suggestions: suggest_followups(primary_intent, None),
            used_context: false,
            active_project,
            active_technology,
            processing_ms,
        };
    }

    // 6. Technology or Category-to-Project lookup
    if matches!(primary_intent, Intent::TechnologyToProjectLookup)
        && (!entities.technologies.is_empty() || !entities.categories.is_empty())
    {
        let needle = entities
            .technologies
            .first()
            .or_else(|| entities.categories.first())
            .expect("checked non-empty");
        let matched_docs = collect_matching_projects(index, needle);
        if !matched_docs.is_empty() {
            let bullets: Vec<String> = matched_docs
                .iter()
                .map(|d| format!("• {}", d.title.replace(" — Overview & Features", "")))
                .collect();
            for d in matched_docs.iter().take(4) {
                push_ref(
                    &mut references,
                    &format!("View {}", d.title.replace(" — Overview & Features", "")),
                    &d.internal_url,
                    false,
                );
            }
            push_ref(&mut references, "View Technical Skills", "/#skills", false);
            return PortiqResponse {
                answer: format!(
                    "{correction_prefix}Verified portfolio projects involving {} ({} found):\n{}",
                    needle,
                    matched_docs.len(),
                    bullets.join("\n")
                ),
                details: Some(
                    matched_docs
                        .iter()
                        .map(|d| first_sentences(&d.content, 2))
                        .take(3)
                        .collect::<Vec<_>>()
                        .join("\n\n"),
                ),
                primary_intent,
                secondary_intents: secondary_intents.to_vec(),
                confidence,
                confidence_label,
                matched_projects: matched_docs
                    .iter()
                    .filter_map(|d| d.related_entities.first().cloned())
                    .collect(),
                matched_technologies: entities.technologies.clone(),
                references,
                follow_up_suggestions: suggest_followups(primary_intent, active_project.as_deref()),
                used_context,
                active_project,
                active_technology,
                processing_ms,
            };
        }
    }

    // 7. Professional Introduction
    if matches!(primary_intent, Intent::ProfessionalIntroduction) {
        let intro = find_doc(index, "profile:intro")
            .map(|d| d.content.clone())
            .unwrap_or_default();
        let about = find_doc(index, "profile:about").map(|d| d.content.clone());
        push_ref(&mut references, "About Kirusigan", "/#about", false);
        push_ref(&mut references, "Download CV", "/Kirusigan_Thevarasa_CV.pdf", true);
        push_ref(&mut references, "GitHub Profile", "https://github.com/kirusigan03", true);
        return PortiqResponse {
            answer: format!("{correction_prefix}{intro}"),
            details: about,
            primary_intent,
            secondary_intents: secondary_intents.to_vec(),
            confidence,
            confidence_label,
            matched_projects: Vec::new(),
            matched_technologies: Vec::new(),
            references,
            follow_up_suggestions: suggest_followups(primary_intent, None),
            used_context: false,
            active_project,
            active_technology,
            processing_ms,
        };
    }

    // 8. Career Interests & Desired Positions
    if matches!(primary_intent, Intent::CareerInterests) {
        let details = find_doc(index, "profile:career").map(|d| d.content.clone());
        push_ref(&mut references, "About & Career Focus", "/#about", false);
        push_ref(&mut references, "Download CV", "/Kirusigan_Thevarasa_CV.pdf", true);
        return PortiqResponse {
            answer: format!(
                "{correction_prefix}Kirusigan is interested in Software Engineering, DevOps, and Full-Stack Development internship opportunities. He is pursuing a B.Sc. (Hons) in Information Technology at the University of Moratuwa and is available for internships."
            ),
            details,
            primary_intent,
            secondary_intents: secondary_intents.to_vec(),
            confidence,
            confidence_label,
            matched_projects: Vec::new(),
            matched_technologies: Vec::new(),
            references,
            follow_up_suggestions: suggest_followups(primary_intent, None),
            used_context: false,
            active_project,
            active_technology,
            processing_ms,
        };
    }

    // 9. Recruiter Strengths / Collaboration / Challenging Projects
    if matches!(primary_intent, Intent::RecruiterStrengths) {
        let doc = find_doc(index, "profile:strengths")
            .map(|d| d.content.clone())
            .unwrap_or_default();
        push_ref(&mut references, "Explore Projects", "/#projects", false);
        push_ref(&mut references, "View Technical Skills", "/#skills", false);
        push_ref(&mut references, "Download CV", "/Kirusigan_Thevarasa_CV.pdf", true);
        return PortiqResponse {
            answer: format!("{correction_prefix}{}", first_sentences(&doc, 3)),
            details: Some(doc),
            primary_intent,
            secondary_intents: secondary_intents.to_vec(),
            confidence,
            confidence_label,
            matched_projects: vec!["swiftdrop".to_string(), "quizbattle-2".to_string()],
            matched_technologies: Vec::new(),
            references,
            follow_up_suggestions: suggest_followups(primary_intent, None),
            used_context: false,
            active_project,
            active_technology,
            processing_ms,
        };
    }

    // 9b. Contact Information & CV Download direct routing
    if matches!(primary_intent, Intent::CvDownload | Intent::ContactInformation) {
        if let Some(doc) = find_doc(index, "contact:details") {
            push_ref(&mut references, "Contact Section", "/#contact", false);
            push_ref(&mut references, "Download CV (PDF)", "/Kirusigan_Thevarasa_CV.pdf", true);
            push_ref(&mut references, "LinkedIn Profile", "https://www.linkedin.com/in/kirusigan-thevarasa-8b31502bb", true);
            return PortiqResponse {
                answer: format!("{correction_prefix}{}", doc.content),
                details: None,
                primary_intent,
                secondary_intents: secondary_intents.to_vec(),
                confidence,
                confidence_label,
                matched_projects: Vec::new(),
                matched_technologies: Vec::new(),
                references,
                follow_up_suggestions: suggest_followups(primary_intent, None),
                used_context: false,
                active_project,
                active_technology,
                processing_ms,
            };
        }
    }

    // 10. GitHub Repository or Live Demo shortcut for an active/mentioned project
    if matches!(primary_intent, Intent::GithubRepository | Intent::LiveDemo)
        && !entities.projects.is_empty()
    {
        let slug = &entities.projects[0];
        if let Some(doc) = find_doc(index, &format!("project:{slug}:overview")) {
            let name = format_project_name(slug);
            push_ref(&mut references, &format!("View {name} project"), &doc.internal_url, false);
            if let Some(contrib) = find_doc(index, &format!("project:{slug}:contributions")) {
                if let Some(ref gh) = contrib.external_url {
                    push_ref(&mut references, &format!("{name} GitHub"), gh, true);
                }
            }
            if let Some(ref ext) = doc.external_url {
                let label = if ext.contains("github.com") {
                    format!("{name} GitHub")
                } else {
                    format!("{name} Live Demo")
                };
                push_ref(&mut references, &label, ext, true);
            }

            let answer = if matches!(primary_intent, Intent::LiveDemo) {
                if let Some(ref ext) = doc.external_url {
                    if !ext.contains("github.com") {
                        format!("{name} is deployed live at {ext}. You can also view the full case study below.")
                    } else {
                        format!("{name} does not have a public hosted demo URL, but the source repository is available on GitHub at {ext}.")
                    }
                } else {
                    format!("No public live demo URL is listed for {name}; check the project case study for architecture and testing details.")
                }
            } else {
                format!("The verified GitHub repository and case study for {name} are linked below.")
            };

            return PortiqResponse {
                answer,
                details: Some(first_sentences(&doc.content, 3)),
                primary_intent,
                secondary_intents: secondary_intents.to_vec(),
                confidence,
                confidence_label,
                matched_projects: entities.projects.clone(),
                matched_technologies: entities.technologies.clone(),
                references,
                follow_up_suggestions: suggest_followups(primary_intent, Some(slug)),
                used_context,
                active_project,
                active_technology,
                processing_ms,
            };
        }
    }

    // 11. Certifications Collection & Targeted Certificate Queries
    if matches!(primary_intent, Intent::Certifications) {
        let cert_docs: Vec<&KnowledgeDocument> = index
            .documents
            .iter()
            .filter(|d| d.category == "certification")
            .collect();

        if normalized_query.contains("aws") || normalized_query.contains("aws certified") {
            let aws_doc = find_doc(index, "cert:aws-cloud-practitioner-essentials");
            push_ref(&mut references, "View Certifications", "/#certifications", false);
            if let Some(d) = aws_doc {
                if let Some(ref ext) = d.external_url {
                    let label = if ext.ends_with(".pdf") {
                        "View AWS Certificate (PDF)"
                    } else {
                        "AWS Certificate Post"
                    };
                    push_ref(&mut references, label, ext, true);
                }
            }
            return PortiqResponse {
                answer: format!(
                    "{correction_prefix}Kirusigan has completed the AWS Cloud Practitioner Essentials training course (AWS Training & Certification, completed October 12, 2026). Note: this is a course completion certificate rather than an exam-based AWS Certified Cloud Practitioner (CLF-C02) certification."
                ),
                details: aws_doc.map(|d| d.content.clone()),
                primary_intent,
                secondary_intents: secondary_intents.to_vec(),
                confidence,
                confidence_label,
                matched_projects: Vec::new(),
                matched_technologies: vec!["AWS".to_string()],
                references,
                follow_up_suggestions: suggest_followups(primary_intent, None),
                used_context: false,
                active_project,
                active_technology,
                processing_ms,
            };
        }

        if normalized_query.contains("python") {
            let py_doc = find_doc(index, "cert:uom-python-beginners");
            push_ref(&mut references, "View Certifications", "/#certifications", false);
            if let Some(d) = py_doc {
                if let Some(ref ext) = d.external_url {
                    push_ref(&mut references, "View Python Certificate", ext, true);
                }
            }
            return PortiqResponse {
                answer: format!(
                    "{correction_prefix}{}",
                    py_doc.map(|d| d.content.clone()).unwrap_or_else(|| {
                        "Kirusigan holds the Python for Beginners participation certificate from CODL, University of Moratuwa (conducted by the Department of Computer Science & Engineering, issued March 30, 2024).".to_string()
                    })
                ),
                details: None,
                primary_intent,
                secondary_intents: secondary_intents.to_vec(),
                confidence,
                confidence_label,
                matched_projects: Vec::new(),
                matched_technologies: vec!["Python".to_string()],
                references,
                follow_up_suggestions: suggest_followups(primary_intent, None),
                used_context: false,
                active_project,
                active_technology,
                processing_ms,
            };
        }

        if normalized_query.contains("web design") {
            let wd_doc = find_doc(index, "cert:uom-web-design");
            push_ref(&mut references, "View Certifications", "/#certifications", false);
            if let Some(d) = wd_doc {
                if let Some(ref ext) = d.external_url {
                    if ext.ends_with(".pdf") {
                        push_ref(&mut references, "View Web Design Certificate (PDF)", ext, true);
                    }
                }
            }
            return PortiqResponse {
                answer: format!(
                    "{correction_prefix}{}",
                    wd_doc.map(|d| d.content.clone()).unwrap_or_default()
                ),
                details: None,
                primary_intent,
                secondary_intents: secondary_intents.to_vec(),
                confidence,
                confidence_label,
                matched_projects: Vec::new(),
                matched_technologies: Vec::new(),
                references,
                follow_up_suggestions: suggest_followups(primary_intent, None),
                used_context: false,
                active_project,
                active_technology,
                processing_ms,
            };
        }

        if normalized_query.contains("moratuwa") {
            let uom_docs: Vec<&KnowledgeDocument> = cert_docs
                .iter()
                .copied()
                .filter(|d| d.id.starts_with("cert:uom-"))
                .collect();
            let list: Vec<String> = uom_docs.iter().map(|d| format!("• {}", d.title)).collect();
            push_ref(&mut references, "View Certifications", "/#certifications", false);
            for d in &uom_docs {
                if let Some(ref ext) = d.external_url {
                    push_ref(&mut references, &format!("View {}", d.title.split(" — ").next().unwrap_or(&d.title)), ext, true);
                }
            }
            return PortiqResponse {
                answer: format!(
                    "{correction_prefix}University of Moratuwa (CODL) online learning courses completed by Kirusigan:\n{}",
                    list.join("\n")
                ),
                details: Some(uom_docs.iter().map(|d| d.content.as_str()).collect::<Vec<_>>().join("\n\n")),
                primary_intent,
                secondary_intents: secondary_intents.to_vec(),
                confidence,
                confidence_label,
                matched_projects: Vec::new(),
                matched_technologies: Vec::new(),
                references,
                follow_up_suggestions: suggest_followups(primary_intent, None),
                used_context: false,
                active_project,
                active_technology,
                processing_ms,
            };
        }

        let list: Vec<String> = cert_docs.iter().map(|d| format!("• {}", d.title)).collect();
        push_ref(&mut references, "View All Certifications", "/#certifications", false);
        for d in cert_docs.iter().take(4) {
            if let Some(ref ext) = d.external_url {
                let label = if ext.ends_with(".pdf") || ext.ends_with(".jpg") {
                    format!("View {}", d.title.split(" — ").next().unwrap_or(&d.title))
                } else {
                    format!("Verify {}", d.title.split(" — ").next().unwrap_or(&d.title))
                };
                push_ref(&mut references, &label, ext, true);
            }
        }
        return PortiqResponse {
            answer: format!(
                "{correction_prefix}Kirusigan has {} verified certificates & course completions (including course completion/participation certificates and credentialed courses):\n{}",
                cert_docs.len(),
                list.join("\n")
            ),
            details: Some(cert_docs.iter().map(|d| d.content.as_str()).collect::<Vec<_>>().join("\n\n")),
            primary_intent,
            secondary_intents: secondary_intents.to_vec(),
            confidence,
            confidence_label,
            matched_projects: Vec::new(),
            matched_technologies: Vec::new(),
            references,
            follow_up_suggestions: suggest_followups(primary_intent, None),
            used_context: false,
            active_project,
            active_technology,
            processing_ms,
        };
    }

    // 11b. Education direct routing
    if matches!(primary_intent, Intent::Education) {
        let edu_docs: Vec<&KnowledgeDocument> = index
            .documents
            .iter()
            .filter(|d| d.category == "education")
            .collect();
        let primary_edu = ranked
            .iter()
            .map(|s| &index.documents[s.doc_index])
            .find(|d| d.category == "education")
            .or_else(|| edu_docs.first().copied());
        if let Some(doc) = primary_edu {
            push_ref(&mut references, "View Education", "/#education", false);
            return PortiqResponse {
                answer: format!("{correction_prefix}{}", first_sentences(&doc.content, 3)),
                details: Some(doc.content.clone()),
                primary_intent,
                secondary_intents: secondary_intents.to_vec(),
                confidence,
                confidence_label,
                matched_projects: Vec::new(),
                matched_technologies: Vec::new(),
                references,
                follow_up_suggestions: suggest_followups(primary_intent, None),
                used_context: false,
                active_project,
                active_technology,
                processing_ms,
            };
        }
    }

    // 12. General Grounded Synthesis from Top Ranked Documents
    let mut selected_docs: Vec<&KnowledgeDocument> = Vec::new();
    for scored in ranked.iter().take(4) {
        if scored.combined_score < 0.20 && !selected_docs.is_empty() {
            break;
        }
        selected_docs.push(&index.documents[scored.doc_index]);
    }

    let top_doc = selected_docs[0];
    let single_project = if entities.projects.len() == 1 && !matches!(primary_intent, Intent::ProjectComparison) {
        Some(entities.projects[0].as_str())
    } else {
        None
    };

    for doc in selected_docs.iter().take(3) {
        if let Some(proj_slug) = single_project {
            if !doc.id.contains(proj_slug) {
                continue;
            }
        }
        push_ref(&mut references, &doc.title, &doc.internal_url, false);
        if let Some(ref ext) = doc.external_url {
            let ext_label = if ext.ends_with(".pdf") {
                "Download / Open PDF"
            } else if ext.contains("github.com") {
                "GitHub Repository"
            } else if ext.contains("coursera.org") || ext.contains("open.uom.lk") {
                "Verify Credential"
            } else {
                "External Link"
            };
            push_ref(&mut references, ext_label, ext, true);
        }
    }

    let answer_body = if matches!(primary_intent, Intent::TechnicalSkills)
        && entities.technologies.is_empty()
        && entities.categories.is_empty()
        && !used_context
    {
        let skill_docs: Vec<&KnowledgeDocument> = index
            .documents
            .iter()
            .filter(|d| d.category == "skills")
            .collect();
        let summary: Vec<String> = skill_docs
            .iter()
            .map(|d| format!("• {}", d.title.replace("Technical Skills — ", "")))
            .collect();
        format!(
            "Kirusigan's verified technical skills span {} categories (distinguishing project-proven experience from technologies currently being learned such as AWS, Terraform, and Kubernetes):\n{}",
            skill_docs.len(),
            summary.join("\n")
        )
    } else if matches!(primary_intent, Intent::ProjectComparison) && entities.projects.len() >= 2 {
        let p1 = find_doc(index, &format!("project:{}:overview", entities.projects[0]));
        let p2 = find_doc(index, &format!("project:{}:overview", entities.projects[1]));
        match (p1, p2) {
            (Some(d1), Some(d2)) => format!(
                "• {}: {}\n\n• {}: {}",
                d1.title.replace(" — Overview & Features", ""),
                first_sentences(&d1.content, 2),
                d2.title.replace(" — Overview & Features", ""),
                first_sentences(&d2.content, 2)
            ),
            _ => first_sentences(&top_doc.content, 3),
        }
    } else {
        first_sentences(&top_doc.content, 3)
    };

    let details = if top_doc.content.len() > answer_body.len() + 20 {
        Some(top_doc.content.clone())
    } else if selected_docs.len() > 1 {
        let extra: Vec<String> = selected_docs
            .iter()
            .skip(1)
            .take(2)
            .filter(|d| single_project.map(|p| d.id.contains(p)).unwrap_or(true))
            .map(|d| format!("{}: {}", d.title, d.content))
            .collect();
        if extra.is_empty() {
            None
        } else {
            Some(extra.join("\n\n"))
        }
    } else {
        None
    };

    PortiqResponse {
        answer: format!("{correction_prefix}{answer_body}"),
        details,
        primary_intent,
        secondary_intents: secondary_intents.to_vec(),
        confidence,
        confidence_label,
        matched_projects: entities.projects.clone(),
        matched_technologies: entities.technologies.clone(),
        references,
        follow_up_suggestions: suggest_followups(primary_intent, active_project.as_deref()),
        used_context,
        active_project,
        active_technology,
        processing_ms,
    }
}
