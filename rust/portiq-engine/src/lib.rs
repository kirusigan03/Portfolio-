pub mod bm25;
pub mod confidence;
pub mod context;
pub mod entities;
pub mod fuzzy;
pub mod intent;
pub mod knowledge;
pub mod normalizer;
pub mod ranking;
pub mod response;
pub mod similarity;
pub mod stopwords;
pub mod synonyms;
pub mod tfidf;
pub mod tokenizer;
pub mod types;

use wasm_bindgen::prelude::*;

use crate::confidence::evaluate_confidence;
use crate::context::ConversationContext;
use crate::entities::recognize_entities;
use crate::intent::classify_intents;
use crate::knowledge::KnowledgeIndex;
use crate::normalizer::normalize_text;
use crate::ranking::rank_documents;
use crate::response::build_response;
use crate::synonyms::resolve_tokens;
use crate::tokenizer::tokenize_and_filter;
use crate::types::{Intent, KnowledgeBase, PortiqResponse};

pub struct EngineCore {
    index: KnowledgeIndex,
    context: ConversationContext,
}

impl EngineCore {
    pub fn from_json(knowledge_json: &str) -> Result<Self, String> {
        let kb: KnowledgeBase =
            serde_json::from_str(knowledge_json).map_err(|e| format!("Invalid knowledge JSON: {e}"))?;
        let index = KnowledgeIndex::build(kb);
        Ok(Self {
            index,
            context: ConversationContext::default(),
        })
    }

    pub fn document_count(&self) -> usize {
        self.index.documents.len()
    }

    pub fn reset_context(&mut self) {
        self.context.reset();
    }

    pub fn query_internal(&mut self, question: &str, elapsed_ms: f64) -> PortiqResponse {
        let normalized = normalize_text(question);
        let (raw_tokens, filtered_keywords) = tokenize_and_filter(question);
        let (resolved_tokens, corrections) = resolve_tokens(&filtered_keywords, &normalized);

        let mut entities = recognize_entities(&resolved_tokens, corrections);
        let (mut primary_intent, secondary_intents) =
            classify_intents(&normalized, &resolved_tokens, &entities);

        let used_context = self.context.apply_context(primary_intent, &mut entities);
        if used_context && primary_intent == Intent::TechnicalSkills {
            primary_intent = Intent::TechnologyStack;
        }

        // Expand retrieval query with resolved context entities when follow-up uses context
        let mut retrieval_terms = resolved_tokens;
        if used_context {
            for proj in &entities.projects {
                retrieval_terms.push(proj.clone());
            }
            for tech in &entities.technologies {
                retrieval_terms.push(tech.to_ascii_lowercase());
            }
        }
        // Include raw_tokens that weren't filler if retrieval_terms is empty
        if retrieval_terms.is_empty() {
            retrieval_terms = raw_tokens;
        }

        let ranked = rank_documents(
            &self.index,
            &retrieval_terms,
            primary_intent,
            &secondary_intents,
            &entities,
        );

        let has_entities = !entities.projects.is_empty()
            || !entities.technologies.is_empty()
            || !entities.categories.is_empty();
        let (confidence, confidence_label) =
            evaluate_confidence(primary_intent, &ranked, has_entities);

        self.context.record_turn(question, primary_intent, &entities);

        build_response(
            &self.index,
            &normalized,
            primary_intent,
            &secondary_intents,
            &entities,
            &ranked,
            confidence,
            confidence_label,
            used_context,
            self.context.active_project.clone(),
            self.context.active_technology.clone(),
            elapsed_ms,
        )
    }
}

#[wasm_bindgen]
pub struct PortiqEngine {
    core: EngineCore,
}

#[wasm_bindgen]
impl PortiqEngine {
    #[wasm_bindgen(constructor)]
    pub fn new(knowledge_json: &str) -> Result<PortiqEngine, JsValue> {
        let core = EngineCore::from_json(knowledge_json)
            .map_err(|e| JsValue::from_str(&e))?;
        Ok(Self { core })
    }

    #[wasm_bindgen(js_name = documentCount)]
    pub fn document_count(&self) -> usize {
        self.core.document_count()
    }

    #[wasm_bindgen(js_name = resetContext)]
    pub fn reset_context(&mut self) {
        self.core.reset_context();
    }

    #[wasm_bindgen]
    pub fn ask(&mut self, question: &str, processing_ms: Option<f64>) -> Result<String, JsValue> {
        let resp = self.core.query_internal(question, processing_ms.unwrap_or(0.0));
        serde_json::to_string(&resp)
            .map_err(|e| JsValue::from_str(&format!("Failed to serialize response: {e}")))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::fuzzy::levenshtein_distance;
    use crate::types::Intent;

    const KB_JSON: &str = include_str!("../../../src/generated/portiq-knowledge.json");

    fn engine() -> EngineCore {
        EngineCore::from_json(KB_JSON).expect("KB should load")
    }

    #[test]
    fn loads_all_generated_documents() {
        let e = engine();
        assert!(e.document_count() >= 50, "expected >= 50 docs, got {}", e.document_count());
    }

    #[test]
    fn computes_levenshtein_and_handles_typos() {
        assert_eq!(levenshtein_distance("keyclock", "keycloak"), 1);
        assert_eq!(levenshtein_distance("kubernets", "kubernetes"), 1);

        let mut e = engine();
        let resp = e.query_internal("Why did you use Keyclock in Swift Drop?", 0.0);
        assert!(resp.matched_projects.contains(&"swiftdrop".to_string()));
        assert!(resp.matched_technologies.contains(&"Keycloak".to_string()));
        assert!(resp.confidence >= 0.65);
    }

    #[test]
    fn retrieves_individual_contributions_for_swiftdrop() {
        let mut e = engine();
        let resp = e.query_internal("What was your contribution to SwiftDrop?", 0.0);
        assert_eq!(resp.primary_intent, Intent::IndividualContribution);
        assert!(resp.answer.contains("Keycloak"));
        assert!(resp.confidence >= 0.70);
    }

    #[test]
    fn resolves_conversation_context_and_topic_switching() {
        let mut e = engine();

        let r1 = e.query_internal("Tell me about SwiftDrop.", 0.0);
        assert_eq!(r1.active_project.as_deref(), Some("swiftdrop"));

        let r2 = e.query_internal("What was your contribution?", 0.0);
        assert!(r2.used_context);
        assert!(r2.matched_projects.contains(&"swiftdrop".to_string()));

        let r3 = e.query_internal("Show me the GitHub repository.", 0.0);
        assert!(r3.used_context);
        assert!(r3.references.iter().any(|l| l.url == "https://github.com/pirathee587/Zentro"));

        // Explicit new project must override prior SwiftDrop context
        let r4 = e.query_internal("How does QuizBattle handle multiple clients?", 0.0);
        assert!(!r4.used_context);
        assert_eq!(r4.active_project.as_deref(), Some("quizbattle-2"));
        assert!(r4.answer.contains("Selector") || r4.answer.contains("NioQuizServer"));
    }

    #[test]
    fn looks_up_projects_by_technology() {
        let mut e = engine();
        let resp = e.query_internal("Which projects use React?", 0.0);
        assert_eq!(resp.primary_intent, Intent::TechnologyToProjectLookup);
        assert!(resp.answer.contains("SwiftDrop"));
        assert!(resp.answer.contains("TechMart"));
    }

    #[test]
    fn handles_unknown_questions_gracefully() {
        let mut e = engine();
        let resp = e.query_internal("What is the weather on Mars tomorrow?", 0.0);
        assert_eq!(resp.primary_intent, Intent::Unknown);
        assert_eq!(resp.confidence_label, "low");
        assert!(!resp.answer.contains("could not find"));
    }

    #[test]
    fn portiq2_final_regressions() {
        let mut e = engine();

        for q in [
            "what posistens h",
            "what possistents he wants?",
            "What positions does he want?",
            "What is his preferred career path?",
            "wat jobs u want",
            "wht job u want",
            "wat role he wants",
            "which job he looking for",
            "what internship u want",
            "what position r u looking for",
            "what job is he interested in",
            "wat kind of dev job he wants",
            "are u looking for devops role",
        ] {
            e.reset_context();
            let r = e.query_internal(q, 0.0);
            assert_eq!(r.primary_intent, Intent::CareerInterests, "Failed career intent for: {q}");
            assert!(r.answer.contains("Software Engineering") && r.answer.contains("DevOps"));
        }

        e.reset_context();
        let work = e.query_internal("Show your portfolio work", 0.0);
        assert_eq!(work.primary_intent, Intent::ProjectCollection);
        assert!(work.answer.contains("SwiftDrop"));

        e.reset_context();
        let fe = e.query_internal("Which projects demonstrate your frontend skills?", 0.0);
        assert_eq!(fe.primary_intent, Intent::TechnologyToProjectLookup);
        assert!(fe.answer.contains("SwiftDrop") && fe.answer.contains("TechMart"));

        e.reset_context();
        let brokers = e.query_internal("What message brokers has Kirusigan used?", 0.0);
        assert_ne!(brokers.primary_intent, Intent::Unknown);
        assert!(brokers.answer.to_ascii_lowercase().contains("kafka") || brokers.answer.to_ascii_lowercase().contains("rabbitmq"));

        e.reset_context();
        let aws = e.query_internal("Are you AWS Certified?", 0.0);
        assert_eq!(aws.primary_intent, Intent::Certifications);
        assert!(aws.answer.contains("course completion certificate"));
        assert!(aws.references.iter().any(|r| r.url == "/certificates/aws-cloud-practitioner-essentials.pdf"));

        e.reset_context();
        let py = e.query_internal("When was your Python certificate issued?", 0.0);
        assert_eq!(py.primary_intent, Intent::Certifications);
        assert!(py.answer.contains("March 30, 2024"));
        assert!(py.references.iter().any(|r| r.url == "/certificates/python-for-beginners.jpg"));

        e.reset_context();
        let wd = e.query_internal("Show me your Web Design certificate.", 0.0);
        assert_eq!(wd.primary_intent, Intent::Certifications);
        assert!(!wd.references.iter().any(|r| r.url.contains("open.uom.lk/verify")));
    }
}
