use crate::types::{Intent, ScoredDocument};

pub fn evaluate_confidence(
    primary_intent: Intent,
    ranked: &[ScoredDocument],
    has_entities: bool,
) -> (f64, String) {
    if matches!(
        primary_intent,
        Intent::Greeting | Intent::AssistantIdentity | Intent::UnprovidedInfo
    ) {
        return (0.96, "high".to_string());
    }

    if matches!(primary_intent, Intent::Unknown) {
        let top_tfidf = ranked.first().map(|r| r.tfidf_score).unwrap_or(0.0);
        if has_entities && top_tfidf >= 0.25 {
            // Valid keyword query without explicit verb
        } else {
            return (0.18, "low".to_string());
        }
    }

    let is_routed_collection_or_profile = matches!(
        primary_intent,
        Intent::ProfessionalIntroduction
            | Intent::CareerInterests
            | Intent::RecruiterStrengths
            | Intent::ProjectCollection
            | Intent::Education
            | Intent::Certifications
            | Intent::ContactInformation
            | Intent::CvDownload
            | Intent::PortiqExplanation
            | Intent::TechnicalSkills
    );

    let top = ranked.first().map(|r| r.combined_score).unwrap_or(0.0);
    let has_lexical_signal = ranked
        .first()
        .map(|r| r.bm25_score > 0.10 || r.tfidf_score > 0.08 || r.entity_boost > 0.20)
        .unwrap_or(false);

    let raw = if has_entities {
        (top * 1.08).max(0.72).min(0.99)
    } else if is_routed_collection_or_profile {
        top.max(0.76).min(0.95)
    } else if has_lexical_signal {
        top.min(0.95)
    } else {
        (top * 0.65).min(0.55)
    };

    let rounded = (raw * 100.0).round() / 100.0;
    let label = if rounded >= 0.68 {
        "high"
    } else if rounded >= 0.42 {
        "medium"
    } else {
        "low"
    };

    (rounded, label.to_string())
}
