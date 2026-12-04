use crate::types::{Intent, ScoredDocument};

pub fn evaluate_confidence(
    primary_intent: Intent,
    ranked: &[ScoredDocument],
    has_entities: bool,
) -> (f64, String) {
    if matches!(primary_intent, Intent::Greeting) {
        return (0.98, "high".to_string());
    }

    let top = ranked.first().map(|r| r.combined_score).unwrap_or(0.0);
    let top_tfidf = ranked.first().map(|r| r.tfidf_score).unwrap_or(0.0);
    let has_lexical_signal = ranked
        .first()
        .map(|r| r.bm25_score > 0.12 || r.tfidf_score > 0.08 || r.entity_boost > 0.25)
        .unwrap_or(false);

    if matches!(primary_intent, Intent::Unknown) {
        if has_entities && top_tfidf >= 0.25 {
            // Valid single-entity keyword query without explicit verb
        } else {
            return (0.18, "low".to_string());
        }
    }

    let raw = if has_entities {
        (top * 1.05).min(0.99)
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
