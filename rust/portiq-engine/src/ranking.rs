use crate::bm25::score_bm25;
use crate::knowledge::KnowledgeIndex;
use crate::similarity::cosine_similarities;
use crate::tfidf::build_query_tfidf;
use crate::types::{Intent, RecognizedEntities, ScoredDocument};

const W_BM25: f64 = 0.35;
const W_TFIDF: f64 = 0.20;
const W_ENTITY: f64 = 0.23;
const W_INTENT: f64 = 0.22;

fn intent_matches_category(intent: Intent, category: &str) -> f64 {
    match (intent, category) {
        (Intent::AssistantIdentity, "portiq-identity") => 1.0,
        (Intent::PortiqExplanation, "portiq") => 1.0,
        (Intent::PortiqExplanation, "portiq-identity") => 0.75,
        (Intent::ProfessionalIntroduction, "profile") => 1.0,
        (Intent::ProfessionalIntroduction, "about") => 0.90,
        (Intent::CareerInterests, "career") => 1.0,
        (Intent::CareerInterests, "profile" | "about") => 0.65,
        (Intent::RecruiterStrengths, "strengths") => 1.0,
        (Intent::RecruiterStrengths, "about" | "career") => 0.70,
        (Intent::ContactInformation, "contact") => 1.0,
        (Intent::CvDownload, "contact" | "career") => 1.0,
        (Intent::Education, "education") => 1.0,
        (Intent::Certifications, "certification") => 1.0,
        (Intent::TechnicalSkills, "skills") => 1.0,
        (Intent::ProjectCollection, "project-overview") => 1.0,
        (Intent::ProjectOverview | Intent::ProjectFeatures, "project-overview") => 1.0,
        (Intent::ProjectArchitecture | Intent::TechnologyStack, "project-architecture") => 1.0,
        (Intent::IndividualContribution, "project-contributions") => 1.0,
        (Intent::SecurityImplementation | Intent::TestingAndValidation | Intent::TechnicalChallenges, "project-security") => 1.0,
        (Intent::TechnologyToProjectLookup, "project-overview") => 1.0,
        (Intent::TechnologyToProjectLookup, "project-architecture") => 0.85,
        (Intent::TechnologyToProjectLookup, "skills") => 0.45,
        (Intent::GithubRepository | Intent::LiveDemo, "project-overview" | "project-contributions") => 0.85,
        (Intent::ProjectComparison, "project-overview" | "project-architecture") => 0.85,
        _ => 0.0,
    }
}

pub fn rank_documents(
    index: &KnowledgeIndex,
    query_terms: &[String],
    primary_intent: Intent,
    secondary_intents: &[Intent],
    entities: &RecognizedEntities,
) -> Vec<ScoredDocument> {
    let bm25_raw = score_bm25(index, query_terms);
    let max_bm25 = bm25_raw
        .iter()
        .copied()
        .fold(0.0_f64, f64::max)
        .max(1e-6);

    let (q_vec, q_norm) = build_query_tfidf(index, query_terms);
    let tfidf_raw = cosine_similarities(index, &q_vec, q_norm);

    let mut scored: Vec<ScoredDocument> = index
        .documents
        .iter()
        .enumerate()
        .map(|(idx, doc)| {
            let bm25_norm = (bm25_raw[idx] / max_bm25).min(1.0);
            let tfidf_score = tfidf_raw[idx].clamp(0.0, 1.0);

            let mut entity_hits: f64 = 0.0;
            for proj in &entities.projects {
                if doc.id.contains(proj) || doc.related_entities.iter().any(|e| e == proj) {
                    entity_hits += 1.0;
                }
            }
            for tech in &entities.technologies {
                let t_low = tech.to_ascii_lowercase();
                if doc.related_entities.iter().any(|e| e.to_ascii_lowercase() == t_low)
                    || doc.content.to_ascii_lowercase().contains(&t_low)
                {
                    entity_hits += 0.6;
                }
            }
            for cat in &entities.categories {
                let c_low = cat.to_ascii_lowercase();
                if doc.content.to_ascii_lowercase().contains(&c_low)
                    || doc.keywords.iter().any(|k| k.to_ascii_lowercase().contains(&c_low))
                {
                    entity_hits += 0.5;
                }
            }
            let entity_boost = (entity_hits / 1.5).min(1.0);

            let mut intent_boost = intent_matches_category(primary_intent, &doc.category);
            for &sec in secondary_intents {
                intent_boost = intent_boost.max(intent_matches_category(sec, &doc.category) * 0.75);
            }

            let mut combined_score =
                W_BM25 * bm25_norm + W_TFIDF * tfidf_score + W_ENTITY * entity_boost + W_INTENT * intent_boost;
            if matches!(primary_intent, Intent::Education)
                && doc.id == "education:uom-bsc-it"
                && !query_terms.iter().any(|t| matches!(t.as_str(), "atchuvely" | "school" | "college"))
            {
                combined_score += 0.18;
            }

            ScoredDocument {
                doc_index: idx,
                bm25_score: bm25_norm,
                tfidf_score,
                entity_boost,
                intent_boost,
                combined_score,
            }
        })
        .collect();

    scored.sort_by(|a, b| b.combined_score.total_cmp(&a.combined_score));
    scored
}
