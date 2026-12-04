use crate::types::{ConversationTurn, Intent, RecognizedEntities};

const MAX_HISTORY: usize = 8;

#[derive(Default)]
pub struct ConversationContext {
    pub active_project: Option<String>,
    pub active_technology: Option<String>,
    pub last_intent: Option<Intent>,
    pub history: Vec<ConversationTurn>,
}

impl ConversationContext {
    pub fn reset(&mut self) {
        self.active_project = None;
        self.active_technology = None;
        self.last_intent = None;
        self.history.clear();
    }

    /// Resolves follow-up queries using previous context ONLY when the user did NOT
    /// explicitly specify a new project, technology, or standalone topic.
    pub fn apply_context(
        &self,
        primary_intent: Intent,
        entities: &mut RecognizedEntities,
    ) -> bool {
        let is_standalone_non_project = matches!(
            primary_intent,
            Intent::Greeting
                | Intent::ProfessionalIntroduction
                | Intent::Education
                | Intent::Certifications
                | Intent::CareerInterests
                | Intent::ContactInformation
                | Intent::CvDownload
                | Intent::PortiqExplanation
        );

        if !entities.projects.is_empty() || !entities.technologies.is_empty() || is_standalone_non_project {
            return false;
        }

        let needs_project_context = matches!(
            primary_intent,
            Intent::FollowUp
                | Intent::IndividualContribution
                | Intent::ProjectArchitecture
                | Intent::SecurityImplementation
                | Intent::TestingAndValidation
                | Intent::TechnicalChallenges
                | Intent::ProjectFeatures
                | Intent::TechnologyStack
                | Intent::TechnicalSkills
                | Intent::GithubRepository
                | Intent::LiveDemo
        );

        if needs_project_context {
            if let Some(ref proj) = self.active_project {
                entities.projects.push(proj.clone());
                return true;
            }
            if let Some(ref tech) = self.active_technology {
                entities.technologies.push(tech.clone());
                return true;
            }
        }

        false
    }

    pub fn record_turn(
        &mut self,
        query: &str,
        primary_intent: Intent,
        entities: &RecognizedEntities,
    ) {
        if let Some(proj) = entities.projects.first() {
            self.active_project = Some(proj.clone());
        } else if matches!(
            primary_intent,
            Intent::Education | Intent::Certifications | Intent::ProfessionalIntroduction | Intent::ContactInformation
        ) {
            // Topic switched cleanly away from a single project
            self.active_project = None;
        }

        if let Some(tech) = entities.technologies.first() {
            self.active_technology = Some(tech.clone());
        }

        self.last_intent = Some(primary_intent);
        self.history.push(ConversationTurn {
            query: query.to_string(),
            primary_intent,
            resolved_project: self.active_project.clone(),
            resolved_technology: self.active_technology.clone(),
        });

        if self.history.len() > MAX_HISTORY {
            let overflow = self.history.len() - MAX_HISTORY;
            self.history.drain(0..overflow);
        }
    }
}
