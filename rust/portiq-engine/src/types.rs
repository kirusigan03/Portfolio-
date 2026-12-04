use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct KnowledgeDocument {
    pub id: String,
    pub title: String,
    pub category: String,
    pub content: String,
    pub keywords: Vec<String>,
    pub related_entities: Vec<String>,
    pub source_reference: String,
    pub internal_url: String,
    pub external_url: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct KnowledgeBase {
    pub version: String,
    #[serde(rename = "generatedAt")]
    pub generated_at: String,
    #[serde(rename = "documentCount")]
    pub document_count: usize,
    pub documents: Vec<KnowledgeDocument>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Intent {
    Greeting,
    AssistantIdentity,
    ProfessionalIntroduction,
    ProjectCollection,
    ProjectOverview,
    ProjectFeatures,
    ProjectArchitecture,
    IndividualContribution,
    TechnologyStack,
    TechnicalSkills,
    SecurityImplementation,
    TestingAndValidation,
    TechnicalChallenges,
    Education,
    Certifications,
    CareerInterests,
    RecruiterStrengths,
    UnprovidedInfo,
    ProjectComparison,
    TechnologyToProjectLookup,
    GithubRepository,
    LiveDemo,
    CvDownload,
    ContactInformation,
    PortiqExplanation,
    FollowUp,
    Unknown,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecognizedEntities {
    pub projects: Vec<String>,
    pub technologies: Vec<String>,
    pub categories: Vec<String>,
    pub corrected_terms: Vec<(String, String)>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ScoredDocument {
    pub doc_index: usize,
    pub bm25_score: f64,
    pub tfidf_score: f64,
    pub entity_boost: f64,
    pub intent_boost: f64,
    pub combined_score: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ReferenceLink {
    pub label: String,
    pub url: String,
    pub is_external: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ConversationTurn {
    pub query: String,
    pub primary_intent: Intent,
    pub resolved_project: Option<String>,
    pub resolved_technology: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PortiqResponse {
    pub answer: String,
    pub details: Option<String>,
    pub primary_intent: Intent,
    pub secondary_intents: Vec<Intent>,
    pub confidence: f64,
    pub confidence_label: String,
    pub matched_projects: Vec<String>,
    pub matched_technologies: Vec<String>,
    pub references: Vec<ReferenceLink>,
    pub follow_up_suggestions: Vec<String>,
    pub used_context: bool,
    pub active_project: Option<String>,
    pub active_technology: Option<String>,
    pub processing_ms: f64,
}
