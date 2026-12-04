use crate::knowledge::KnowledgeIndex;
use crate::types::{Intent, KnowledgeDocument, PortiqResponse, RecognizedEntities, ReferenceLink, ScoredDocument};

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
        _ => "Project",
    }
}

fn suggest_followups(intent: Intent, active_project: Option<&str>) -> Vec<String> {
    if let Some(slug) = active_project {
        let name = format_project_name(slug);
        return match intent {
            Intent::IndividualContribution => vec![
                format!("What architecture does {name} use?"),
                format!("What technologies were used in {name}?"),
                format!("Show me the {name} GitHub repository"),
            ],
            Intent::ProjectArchitecture | Intent::TechnologyStack => vec![
                format!("What was your individual contribution to {name}?"),
                format!("How was security implemented in {name}?"),
                format!("Show me the {name} GitHub repository"),
            ],
            _ => vec![
                format!("What was your contribution to {name}?"),
                format!("What technologies did {name} use?"),
                format!("Show me the {name} GitHub repository"),
            ],
        };
    }

    match intent {
        Intent::TechnicalSkills | Intent::TechnologyToProjectLookup => vec![
            "Which projects use React?".to_string(),
            "Are you familiar with DevOps?".to_string(),
            "Tell me about SwiftDrop".to_string(),
        ],
        Intent::Education | Intent::Certifications => vec![
            "What certifications have you completed?".to_string(),
            "Tell me about QuizBattle 2.0".to_string(),
            "Can I download your CV?".to_string(),
        ],
        _ => vec![
            "Tell me about SwiftDrop".to_string(),
            "What are your technical skills?".to_string(),
            "What certifications have you completed?".to_string(),
        ],
    }
}

fn collect_matching_projects<'a>(
    index: &'a KnowledgeIndex,
    tech: &str,
) -> Vec<&'a KnowledgeDocument> {
    let needle = tech.to_ascii_lowercase();
    index
        .documents
        .iter()
        .filter(|d| {
            d.category == "project-overview"
                && (d.related_entities.iter().any(|e| e.to_ascii_lowercase() == needle)
                    || d.keywords.iter().any(|k| k.to_ascii_lowercase().contains(&needle))
                    || d.content.to_ascii_lowercase().contains(&needle))
        })
        .collect()
}

pub fn build_response(
    index: &KnowledgeIndex,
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

    // 1. Greeting
    if matches!(primary_intent, Intent::Greeting) {
        return PortiqResponse {
            answer: "Hello! I am PortIQ, Kirusigan Thevarasa's Rust & WebAssembly portfolio assistant. Ask me about his projects (such as SwiftDrop, TechMart, SmartJob, QuizBattle 2.0, or Scoreline), individual contributions, technical skills, education, certifications, or how to contact him.".to_string(),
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

    // 2. Low-confidence / Unknown
    if confidence < 0.30 || ranked.is_empty() {
        return PortiqResponse {
            answer: "I could not find a verified match in Kirusigan's portfolio knowledge base for that question. Try asking about his projects (SwiftDrop, TechMart, SmartJob, Serani AI, QuizBattle 2.0, Scoreline, NextGen, IMS, Farm2Route Waypoint), technical skills, education, certifications, or CV.".to_string(),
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
                "Tell me about SwiftDrop".to_string(),
                "What are your technical skills?".to_string(),
            ],
            used_context: false,
            active_project,
            active_technology,
            processing_ms,
        };
    }

    // 3. Technology-to-Project lookup ("Which projects use React?")
    if matches!(primary_intent, Intent::TechnologyToProjectLookup) && !entities.technologies.is_empty() {
        let tech = &entities.technologies[0];
        let matched_docs = collect_matching_projects(index, tech);
        if !matched_docs.is_empty() {
            let bullets: Vec<String> = matched_docs
                .iter()
                .map(|d| format!("• {}", d.title.replace(" — Overview & Features", "")))
                .collect();
            for d in &matched_docs {
                push_ref(&mut references, &d.title.replace(" — Overview & Features", ""), &d.internal_url, false);
            }
            push_ref(&mut references, "Technical Skills", "/#skills", false);
            return PortiqResponse {
                answer: format!(
                    "Verified portfolio projects using {} ({} found):\n{}",
                    tech,
                    matched_docs.len(),
                    bullets.join("\n")
                ),
                details: Some(
                    matched_docs
                        .iter()
                        .map(|d| d.content.as_str())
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

    // 4. GitHub Repository or Live Demo shortcut for an active/mentioned project
    if matches!(primary_intent, Intent::GithubRepository | Intent::LiveDemo) && !entities.projects.is_empty() {
        let slug = &entities.projects[0];
        if let Some(doc) = index
            .documents
            .iter()
            .find(|d| d.id == format!("project:{slug}:overview"))
        {
            let name = format_project_name(slug);
            push_ref(&mut references, &format!("{name} Case Study"), &doc.internal_url, false);
            if let Some(contrib) = index
                .documents
                .iter()
                .find(|d| d.id == format!("project:{slug}:contributions"))
            {
                if let Some(ref gh) = contrib.external_url {
                    push_ref(&mut references, &format!("{name} GitHub Repository"), gh, true);
                }
            }
            if let Some(ref ext) = doc.external_url {
                let label = if ext.contains("github.com") {
                    format!("{name} GitHub Repository")
                } else {
                    format!("{name} Live Demo")
                };
                push_ref(&mut references, &label, ext, true);
            }

            let answer = if matches!(primary_intent, Intent::LiveDemo) {
                if let Some(ref ext) = doc.external_url {
                    if !ext.contains("github.com") {
                        format!("{name} is deployed live at {ext}. You can also inspect the full case study and repository links below.")
                    } else {
                        format!("{name} does not have a public web live demo URL listed, but the full source repository is available on GitHub at {ext}.")
                    }
                } else {
                    format!("No public live demo URL is listed for {name}; check the project case study for architecture and testing details.")
                }
            } else {
                format!("The verified source repository and case study for {name} are linked below.")
            };

            return PortiqResponse {
                answer,
                details: Some(doc.content.clone()),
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

    // 5. General Grounded Synthesis from Top Ranked Documents
    let mut selected_docs: Vec<&KnowledgeDocument> = Vec::new();
    for scored in ranked.iter().take(4) {
        if scored.combined_score < 0.20 && !selected_docs.is_empty() {
            break;
        }
        let doc = &index.documents[scored.doc_index];
        selected_docs.push(doc);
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

    // Build concise answer + optional expanded details
    let mut answer_parts = Vec::new();
    if !entities.corrected_terms.is_empty() {
        let corr: Vec<String> = entities
            .corrected_terms
            .iter()
            .map(|(orig, fixed)| format!("'{orig}' → '{fixed}'"))
            .collect();
        answer_parts.push(format!("(Interpreted {})", corr.join(", ")));
    }

    if matches!(primary_intent, Intent::Certifications) {
        let cert_docs: Vec<&KnowledgeDocument> = index
            .documents
            .iter()
            .filter(|d| d.category == "certification")
            .collect();
        let list: Vec<String> = cert_docs
            .iter()
            .map(|d| format!("• {}", d.title))
            .collect();
        answer_parts.push(format!(
            "Kirusigan has {} verified certifications:\n{}",
            cert_docs.len(),
            list.join("\n")
        ));
    } else if matches!(primary_intent, Intent::TechnicalSkills)
        && entities.technologies.is_empty()
        && entities.categories.is_empty()
        && !used_context
        && !top_doc.id.starts_with("skills:")
    {
        let skill_docs: Vec<&KnowledgeDocument> = index
            .documents
            .iter()
            .filter(|d| d.category == "skills")
            .collect();
        let summary: Vec<String> = skill_docs
            .iter()
            .take(5)
            .map(|d| format!("• {}", d.title.replace("Technical Skills — ", "")))
            .collect();
        answer_parts.push(format!(
            "Kirusigan's verified skills span 10 categories (distinguishing project-proven experience from technologies currently being learned like AWS, Terraform, and Kubernetes):\n{}\nPlus Databases, Cloud & DevOps, Security & Auth, Networking & Architecture, AI, and Testing Tools.",
            summary.join("\n")
        ));
    } else if matches!(primary_intent, Intent::TechnicalSkills)
        && entities.technologies.is_empty()
        && entities.categories.is_empty()
        && !used_context
        && (top_doc.title.contains("Programming Languages") == false)
        && selected_docs.len() >= 2
        && (selected_docs[0].id == "skills:languages" && selected_docs[1].id == "skills:frontend")
    {
        answer_parts.push(top_doc.content.clone());
    } else if matches!(primary_intent, Intent::ProjectComparison) && selected_docs.len() >= 2 {
        let comp: Vec<String> = selected_docs
            .iter()
            .take(2)
            .map(|d| format!("• {}: {}", d.title, d.content))
            .collect();
        answer_parts.push(comp.join("\n\n"));
    } else {
        answer_parts.push(top_doc.content.clone());
    }

    let details = if selected_docs.len() > 1 {
        let extra: Vec<String> = selected_docs
            .iter()
            .skip(1)
            .take(2)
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
        answer: answer_parts.join(" "),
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
