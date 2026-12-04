export type PortiqIntent =
  | "greeting"
  | "assistant_identity"
  | "professional_introduction"
  | "project_collection"
  | "project_overview"
  | "project_features"
  | "project_architecture"
  | "individual_contribution"
  | "technology_stack"
  | "technical_skills"
  | "security_implementation"
  | "testing_and_validation"
  | "technical_challenges"
  | "education"
  | "certifications"
  | "career_interests"
  | "recruiter_strengths"
  | "unprovided_info"
  | "project_comparison"
  | "technology_to_project_lookup"
  | "github_repository"
  | "live_demo"
  | "cv_download"
  | "contact_information"
  | "portiq_explanation"
  | "follow_up"
  | "unknown";

export interface PortiqReferenceLink {
  label: string;
  url: string;
  is_external: boolean;
}

export interface PortiqResponse {
  answer: string;
  details: string | null;
  primary_intent: PortiqIntent;
  secondary_intents: PortiqIntent[];
  confidence: number;
  confidence_label: "high" | "medium" | "low";
  matched_projects: string[];
  matched_technologies: string[];
  references: PortiqReferenceLink[];
  follow_up_suggestions: string[];
  used_context: boolean;
  active_project: string | null;
  active_technology: string | null;
  processing_ms: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  response?: PortiqResponse;
  timestamp: number;
}

export type PortiqWorkerRequest =
  | { id: number; type: "init" }
  | { id: number; type: "ask"; question: string }
  | { id: number; type: "reset" };

export type PortiqWorkerResponse =
  | { id: number; type: "ready"; documentCount: number }
  | { id: number; type: "answer"; response: PortiqResponse }
  | { id: number; type: "reset_ok" }
  | { id: number; type: "error"; error: string };
