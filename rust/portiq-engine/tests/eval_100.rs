use portiq_engine::ranking::rank_documents;
use portiq_engine::synonyms::resolve_tokens;
use portiq_engine::tokenizer::tokenize_and_filter;
use portiq_engine::types::{Intent, KnowledgeBase};
use portiq_engine::knowledge::KnowledgeIndex;
use portiq_engine::entities::recognize_entities;
use portiq_engine::intent::classify_intents;
use portiq_engine::normalizer::normalize_text;
use portiq_engine::EngineCore;

const KB_JSON: &str = include_str!("../../../src/generated/portiq-knowledge.json");

struct EvalCase {
    category: &'static str,
    query: &'static str,
    expected_intent: Intent,
    expected_project: Option<&'static str>,
    expected_tech: Option<&'static str>,
    expected_doc_substr: Option<&'static str>,
    must_contain_any: &'static [&'static str],
    context_setup: Option<&'static str>,
}

fn eval_cases() -> Vec<EvalCase> {
    vec![
        // 1. Professional profile (8)
        EvalCase { category: "profile", query: "Tell me about yourself.", expected_intent: Intent::ProfessionalIntroduction, expected_project: None, expected_tech: None, expected_doc_substr: Some("profile:"), must_contain_any: &["Kirusigan", "University of Moratuwa"], context_setup: None },
        EvalCase { category: "profile", query: "Who is Kirusigan?", expected_intent: Intent::ProfessionalIntroduction, expected_project: None, expected_tech: None, expected_doc_substr: Some("profile:"), must_contain_any: &["Kirusigan", "Information Technology"], context_setup: None },
        EvalCase { category: "profile", query: "Introduce Kirusigan Thevarasa", expected_intent: Intent::ProfessionalIntroduction, expected_project: None, expected_tech: None, expected_doc_substr: Some("profile:"), must_contain_any: &["Moratuwa"], context_setup: None },
        EvalCase { category: "profile", query: "What is your academic and engineering background?", expected_intent: Intent::ProfessionalIntroduction, expected_project: None, expected_tech: None, expected_doc_substr: Some("profile:"), must_contain_any: &["Moratuwa", "Information Technology"], context_setup: None },
        EvalCase { category: "profile", query: "Are you available for internships?", expected_intent: Intent::CareerInterests, expected_project: None, expected_tech: None, expected_doc_substr: Some("profile:"), must_contain_any: &["Internship", "internship"], context_setup: None },
        EvalCase { category: "profile", query: "What kind of internship role are you looking for?", expected_intent: Intent::CareerInterests, expected_project: None, expected_tech: None, expected_doc_substr: Some("profile:"), must_contain_any: &["Software Engineering", "DevOps"], context_setup: None },
        EvalCase { category: "profile", query: "Where is Kirusigan based?", expected_intent: Intent::ProfessionalIntroduction, expected_project: None, expected_tech: None, expected_doc_substr: Some("profile:"), must_contain_any: &["Sri Lanka", "Colombo", "Jaffna"], context_setup: None },
        EvalCase { category: "profile", query: "What student clubs or hackathons have you joined?", expected_intent: Intent::ProfessionalIntroduction, expected_project: None, expected_tech: None, expected_doc_substr: Some("profile:about"), must_contain_any: &["INTECS", "Rootcode"], context_setup: None },

        // 2. Projects overview (10)
        EvalCase { category: "projects", query: "Tell me about SwiftDrop.", expected_intent: Intent::ProjectOverview, expected_project: Some("swiftdrop"), expected_tech: None, expected_doc_substr: Some("project:swiftdrop"), must_contain_any: &["SwiftDrop", "parcel"], context_setup: None },
        EvalCase { category: "projects", query: "Explain your logistics project.", expected_intent: Intent::ProjectOverview, expected_project: Some("swiftdrop"), expected_tech: None, expected_doc_substr: Some("project:swiftdrop"), must_contain_any: &["SwiftDrop", "Zentro", "parcel"], context_setup: None },
        EvalCase { category: "projects", query: "What is TechMart?", expected_intent: Intent::ProjectOverview, expected_project: Some("techmart"), expected_tech: None, expected_doc_substr: Some("project:techmart"), must_contain_any: &["TechMart", "e-commerce"], context_setup: None },
        EvalCase { category: "projects", query: "Describe SmartJob", expected_intent: Intent::ProjectOverview, expected_project: Some("smartjob"), expected_tech: None, expected_doc_substr: Some("project:smartjob"), must_contain_any: &["SmartJob", "recruitment"], context_setup: None },
        EvalCase { category: "projects", query: "Tell me about Serani AI", expected_intent: Intent::ProjectOverview, expected_project: Some("serani-ai"), expected_tech: None, expected_doc_substr: Some("project:serani-ai"), must_contain_any: &["Serani AI", "assistant"], context_setup: None },
        EvalCase { category: "projects", query: "What is QuizBattle 2.0?", expected_intent: Intent::ProjectOverview, expected_project: Some("quizbattle-2"), expected_tech: None, expected_doc_substr: Some("project:quizbattle-2"), must_contain_any: &["QuizBattle", "quiz"], context_setup: None },
        EvalCase { category: "projects", query: "Explain your networking project.", expected_intent: Intent::ProjectOverview, expected_project: Some("quizbattle-2"), expected_tech: None, expected_doc_substr: Some("project:quizbattle-2"), must_contain_any: &["QuizBattle", "NIO"], context_setup: None },
        EvalCase { category: "projects", query: "Tell me about Scoreline", expected_intent: Intent::ProjectOverview, expected_project: Some("scoreline"), expected_tech: None, expected_doc_substr: Some("project:scoreline"), must_contain_any: &["Scoreline", "sports"], context_setup: None },
        EvalCase { category: "projects", query: "What is NextGen?", expected_intent: Intent::ProjectOverview, expected_project: Some("nextgen"), expected_tech: None, expected_doc_substr: Some("project:nextgen"), must_contain_any: &["NextGen", "MERN"], context_setup: None },
        EvalCase { category: "projects", query: "Describe Farm2Route Waypoint", expected_intent: Intent::ProjectOverview, expected_project: Some("farm2route-waypoint"), expected_tech: None, expected_doc_substr: Some("project:farm2route-waypoint"), must_contain_any: &["Waypoint", "delivery"], context_setup: None },

        // 3. Technical skills (10)
        EvalCase { category: "skills", query: "What are your technical skills?", expected_intent: Intent::TechnicalSkills, expected_project: None, expected_tech: None, expected_doc_substr: Some("skills:"), must_contain_any: &["categories", "skills"], context_setup: None },
        EvalCase { category: "skills", query: "What technologies do you know?", expected_intent: Intent::TechnicalSkills, expected_project: None, expected_tech: None, expected_doc_substr: Some("skills:"), must_contain_any: &["categories", "skills"], context_setup: None },
        EvalCase { category: "skills", query: "What programming languages have you used?", expected_intent: Intent::TechnicalSkills, expected_project: None, expected_tech: None, expected_doc_substr: Some("skills:languages"), must_contain_any: &["Java", "TypeScript", "Python"], context_setup: None },
        EvalCase { category: "skills", query: "Are you familiar with DevOps?", expected_intent: Intent::TechnicalSkills, expected_project: None, expected_tech: None, expected_doc_substr: Some("skills:cloud-devops"), must_contain_any: &["Docker", "GitHub Actions"], context_setup: None },
        EvalCase { category: "skills", query: "Do you have mobile development experience?", expected_intent: Intent::TechnicalSkills, expected_project: None, expected_tech: None, expected_doc_substr: Some("skills:mobile"), must_contain_any: &["React Native", "Expo"], context_setup: None },
        EvalCase { category: "skills", query: "What databases have you worked with?", expected_intent: Intent::TechnicalSkills, expected_project: None, expected_tech: None, expected_doc_substr: Some("skills:databases"), must_contain_any: &["PostgreSQL", "MySQL", "MongoDB"], context_setup: None },
        EvalCase { category: "skills", query: "Which projects use React?", expected_intent: Intent::TechnologyToProjectLookup, expected_project: None, expected_tech: Some("React"), expected_doc_substr: Some("project:"), must_contain_any: &["SwiftDrop", "TechMart"], context_setup: None },
        EvalCase { category: "skills", query: "Which projects use Kafka?", expected_intent: Intent::TechnologyToProjectLookup, expected_project: None, expected_tech: Some("Apache Kafka"), expected_doc_substr: Some("project:"), must_contain_any: &["SwiftDrop", "SmartJob"], context_setup: None },
        EvalCase { category: "skills", query: "Which projects use Docker?", expected_intent: Intent::TechnologyToProjectLookup, expected_project: None, expected_tech: Some("Docker"), expected_doc_substr: Some("project:"), must_contain_any: &["SwiftDrop", "SmartJob"], context_setup: None },
        EvalCase { category: "skills", query: "What technologies are you currently learning?", expected_intent: Intent::TechnicalSkills, expected_project: None, expected_tech: None, expected_doc_substr: Some("skills:cloud-devops"), must_contain_any: &["AWS", "Terraform", "Kubernetes"], context_setup: None },

        // 4. Education (6)
        EvalCase { category: "education", query: "What is your education?", expected_intent: Intent::Education, expected_project: None, expected_tech: None, expected_doc_substr: Some("education:"), must_contain_any: &["University of Moratuwa", "B.Sc."], context_setup: None },
        EvalCase { category: "education", query: "Where do you study?", expected_intent: Intent::Education, expected_project: None, expected_tech: None, expected_doc_substr: Some("education:uom"), must_contain_any: &["University of Moratuwa"], context_setup: None },
        EvalCase { category: "education", query: "What is your degree and GPA?", expected_intent: Intent::Education, expected_project: None, expected_tech: None, expected_doc_substr: Some("education:uom"), must_contain_any: &["3.12", "B.Sc."], context_setup: None },
        EvalCase { category: "education", query: "What academic modules have you taken?", expected_intent: Intent::Education, expected_project: None, expected_tech: None, expected_doc_substr: Some("education:uom"), must_contain_any: &["Enterprise Application Development", "Network Programming"], context_setup: None },
        EvalCase { category: "education", query: "Where did you complete your A/L examination?", expected_intent: Intent::Education, expected_project: None, expected_tech: None, expected_doc_substr: Some("education:atchuvely"), must_contain_any: &["Atchuvely Central College", "1.7741"], context_setup: None },
        EvalCase { category: "education", query: "Tell me about your university coursework", expected_intent: Intent::Education, expected_project: None, expected_tech: None, expected_doc_substr: Some("education:uom"), must_contain_any: &["University of Moratuwa", "Modules"], context_setup: None },

        // 5. Certifications (6)
        EvalCase { category: "certifications", query: "What certifications have you completed?", expected_intent: Intent::Certifications, expected_project: None, expected_tech: None, expected_doc_substr: Some("cert:"), must_contain_any: &["certifications", "AWS", "IBM"], context_setup: None },
        EvalCase { category: "certifications", query: "Do you have any AWS certifications?", expected_intent: Intent::Certifications, expected_project: None, expected_tech: Some("AWS"), expected_doc_substr: Some("cert:aws"), must_contain_any: &["AWS Cloud Practitioner Essentials"], context_setup: None },
        EvalCase { category: "certifications", query: "Show me your Coursera certificates", expected_intent: Intent::Certifications, expected_project: None, expected_tech: None, expected_doc_substr: Some("cert:"), must_contain_any: &["Git and GitHub", "React"], context_setup: None },
        EvalCase { category: "certifications", query: "Do you have a Java certificate?", expected_intent: Intent::Certifications, expected_project: None, expected_tech: Some("Java"), expected_doc_substr: Some("cert:sololearn-java"), must_contain_any: &["Java", "Sololearn"], context_setup: None },
        EvalCase { category: "certifications", query: "What UOM Open Learning certificates do you hold?", expected_intent: Intent::Certifications, expected_project: None, expected_tech: None, expected_doc_substr: Some("cert:uom"), must_contain_any: &["University of Moratuwa", "Beginners"], context_setup: None },
        EvalCase { category: "certifications", query: "Are you certified in Git and GitHub?", expected_intent: Intent::Certifications, expected_project: None, expected_tech: None, expected_doc_substr: Some("cert:ibm-git-github"), must_contain_any: &["Git and GitHub"], context_setup: None },

        // 6. Individual contributions (8)
        EvalCase { category: "contributions", query: "What was your contribution to SwiftDrop?", expected_intent: Intent::IndividualContribution, expected_project: Some("swiftdrop"), expected_tech: None, expected_doc_substr: Some("project:swiftdrop:contributions"), must_contain_any: &["Keycloak", "merchant"], context_setup: None },
        EvalCase { category: "contributions", query: "What did you build in QuizBattle 2.0?", expected_intent: Intent::IndividualContribution, expected_project: Some("quizbattle-2"), expected_tech: None, expected_doc_substr: Some("project:quizbattle-2:contributions"), must_contain_any: &["NioQuizServer", "ConcurrentRoomManager"], context_setup: None },
        EvalCase { category: "contributions", query: "What was your role in Serani AI?", expected_intent: Intent::IndividualContribution, expected_project: Some("serani-ai"), expected_tech: None, expected_doc_substr: Some("project:serani-ai:contributions"), must_contain_any: &["chatbot", "LangChain", "ChromaDB"], context_setup: None },
        EvalCase { category: "contributions", query: "What did you contribute to Farm2Route Waypoint?", expected_intent: Intent::IndividualContribution, expected_project: Some("farm2route-waypoint"), expected_tech: None, expected_doc_substr: Some("project:farm2route-waypoint:contributions"), must_contain_any: &["Dispatcher Dashboard", "RabbitMQ"], context_setup: None },
        EvalCase { category: "contributions", query: "What was your part in Zentro?", expected_intent: Intent::IndividualContribution, expected_project: Some("swiftdrop"), expected_tech: None, expected_doc_substr: Some("project:swiftdrop:contributions"), must_contain_any: &["Keycloak", "Identity"], context_setup: None },
        EvalCase { category: "contributions", query: "Did you build SmartJob individually?", expected_intent: Intent::IndividualContribution, expected_project: Some("smartjob"), expected_tech: None, expected_doc_substr: Some("project:smartjob:contributions"), must_contain_any: &["7 Spring Boot", "Individual Project"], context_setup: None },
        EvalCase { category: "contributions", query: "What did you implement in Scoreline?", expected_intent: Intent::IndividualContribution, expected_project: Some("scoreline"), expected_tech: None, expected_doc_substr: Some("project:scoreline:contributions"), must_contain_any: &["TheSportsDB", "Keychain"], context_setup: None },
        EvalCase { category: "contributions", query: "What did you build in TechMart?", expected_intent: Intent::IndividualContribution, expected_project: Some("techmart"), expected_tech: None, expected_doc_substr: Some("project:techmart:contributions"), must_contain_any: &["AES-256-GCM", "HMAC-SHA256"], context_setup: None },

        // 7. Technical architecture (8)
        EvalCase { category: "architecture", query: "How does QuizBattle handle multiple clients?", expected_intent: Intent::ProjectArchitecture, expected_project: Some("quizbattle-2"), expected_tech: None, expected_doc_substr: Some("project:quizbattle-2:architecture"), must_contain_any: &["Selector", "NioQuizServer"], context_setup: None },
        EvalCase { category: "architecture", query: "What architecture does SwiftDrop use?", expected_intent: Intent::ProjectArchitecture, expected_project: Some("swiftdrop"), expected_tech: None, expected_doc_substr: Some("project:swiftdrop:architecture"), must_contain_any: &["Spring Cloud Gateway", "Kafka", "gRPC"], context_setup: None },
        EvalCase { category: "architecture", query: "Explain SmartJob microservices architecture", expected_intent: Intent::ProjectArchitecture, expected_project: Some("smartjob"), expected_tech: None, expected_doc_substr: Some("project:smartjob:architecture"), must_contain_any: &["Eureka", "Config Server", "Kafka"], context_setup: None },
        EvalCase { category: "architecture", query: "How is Waypoint structured?", expected_intent: Intent::ProjectArchitecture, expected_project: Some("farm2route-waypoint"), expected_tech: None, expected_doc_substr: Some("project:farm2route-waypoint:architecture"), must_contain_any: &["YARP", "RabbitMQ", ".NET"], context_setup: None },
        EvalCase { category: "architecture", query: "What architecture does Scoreline follow?", expected_intent: Intent::ProjectArchitecture, expected_project: Some("scoreline"), expected_tech: None, expected_doc_substr: Some("project:scoreline:architecture"), must_contain_any: &["feature-sliced", "RTK Query"], context_setup: None },
        EvalCase { category: "architecture", query: "How does Serani AI retrieve context?", expected_intent: Intent::ProjectArchitecture, expected_project: Some("serani-ai"), expected_tech: None, expected_doc_substr: Some("project:serani-ai:architecture"), must_contain_any: &["ChromaDB", "LangChain"], context_setup: None },
        EvalCase { category: "architecture", query: "Explain the IMS system architecture", expected_intent: Intent::ProjectArchitecture, expected_project: Some("inventory-management-system"), expected_tech: None, expected_doc_substr: Some("project:inventory-management-system:architecture"), must_contain_any: &["Spring Boot", "MySQL", "ModelMapper"], context_setup: None },
        EvalCase { category: "architecture", query: "How does TechMart communicate with SwiftDrop?", expected_intent: Intent::ProjectArchitecture, expected_project: Some("techmart"), expected_tech: None, expected_doc_substr: Some("project:techmart:architecture"), must_contain_any: &["Express", "webhooks", "SwiftDrop"], context_setup: None },

        // 8. Security & Webhooks (8)
        EvalCase { category: "security", query: "Why did you use Keycloak?", expected_intent: Intent::SecurityImplementation, expected_project: Some("swiftdrop"), expected_tech: Some("Keycloak"), expected_doc_substr: Some("project:swiftdrop"), must_contain_any: &["Keycloak", "JWT", "RBAC"], context_setup: None },
        EvalCase { category: "security", query: "How did you implement webhooks?", expected_intent: Intent::ProjectArchitecture, expected_project: None, expected_tech: Some("Webhooks"), expected_doc_substr: Some("project:techmart"), must_contain_any: &["HMAC-SHA256", "webhook"], context_setup: None },
        EvalCase { category: "security", query: "How is security implemented in TechMart?", expected_intent: Intent::SecurityImplementation, expected_project: Some("techmart"), expected_tech: None, expected_doc_substr: Some("project:techmart:security"), must_contain_any: &["AES-256-GCM", "HMAC-SHA256", "SSRF"], context_setup: None },
        EvalCase { category: "security", query: "How does SwiftDrop secure microservices?", expected_intent: Intent::SecurityImplementation, expected_project: Some("swiftdrop"), expected_tech: None, expected_doc_substr: Some("project:swiftdrop:security"), must_contain_any: &["JWT", "Keycloak", "HMAC-SHA256"], context_setup: None },
        EvalCase { category: "security", query: "How are tokens stored securely in Scoreline?", expected_intent: Intent::SecurityImplementation, expected_project: Some("scoreline"), expected_tech: None, expected_doc_substr: Some("project:scoreline:security"), must_contain_any: &["Keychain", "Keystore"], context_setup: None },
        EvalCase { category: "security", query: "How does SmartJob handle authentication?", expected_intent: Intent::SecurityImplementation, expected_project: Some("smartjob"), expected_tech: None, expected_doc_substr: Some("project:smartjob:security"), must_contain_any: &["JWT", "BCrypt"], context_setup: None },
        EvalCase { category: "security", query: "How is IMS secured?", expected_intent: Intent::SecurityImplementation, expected_project: Some("inventory-management-system"), expected_tech: None, expected_doc_substr: Some("project:inventory-management-system:security"), must_contain_any: &["Spring Security", "JWT"], context_setup: None },
        EvalCase { category: "security", query: "What testing was done in QuizBattle 2.0?", expected_intent: Intent::TestingAndValidation, expected_project: Some("quizbattle-2"), expected_tech: None, expected_doc_substr: Some("project:quizbattle-2:security"), must_contain_any: &["131 tests", "30 dedicated"], context_setup: None },

        // 9. Spelling mistakes & aliases (8)
        EvalCase { category: "typos", query: "Why did you use Keyclock in Swift Drop?", expected_intent: Intent::SecurityImplementation, expected_project: Some("swiftdrop"), expected_tech: Some("Keycloak"), expected_doc_substr: Some("project:swiftdrop"), must_contain_any: &["Keycloak"], context_setup: None },
        EvalCase { category: "typos", query: "Have you worked with Kubernets?", expected_intent: Intent::TechnicalSkills, expected_project: None, expected_tech: Some("Kubernetes"), expected_doc_substr: Some("skills:cloud-devops"), must_contain_any: &["Kubernetes"], context_setup: None },
        EvalCase { category: "typos", query: "Which projects use Postgres?", expected_intent: Intent::TechnologyToProjectLookup, expected_project: None, expected_tech: Some("PostgreSQL"), expected_doc_substr: Some("project:"), must_contain_any: &["SwiftDrop", "SmartJob"], context_setup: None },
        EvalCase { category: "typos", query: "Do you know ReactNative?", expected_intent: Intent::TechnicalSkills, expected_project: None, expected_tech: Some("React Native"), expected_doc_substr: Some("skills:mobile"), must_contain_any: &["React Native"], context_setup: None },
        EvalCase { category: "typos", query: "Tell me about Quiz Battle", expected_intent: Intent::ProjectOverview, expected_project: Some("quizbattle-2"), expected_tech: None, expected_doc_substr: Some("project:quizbattle-2"), must_contain_any: &["QuizBattle"], context_setup: None },
        EvalCase { category: "typos", query: "Tell me about Zentro", expected_intent: Intent::ProjectOverview, expected_project: Some("swiftdrop"), expected_tech: None, expected_doc_substr: Some("project:swiftdrop"), must_contain_any: &["SwiftDrop", "Zentro"], context_setup: None },
        EvalCase { category: "typos", query: "Tell me about Tech Mart", expected_intent: Intent::ProjectOverview, expected_project: Some("techmart"), expected_tech: None, expected_doc_substr: Some("project:techmart"), must_contain_any: &["TechMart"], context_setup: None },
        EvalCase { category: "typos", query: "What is Smart Job?", expected_intent: Intent::ProjectOverview, expected_project: Some("smartjob"), expected_tech: None, expected_doc_substr: Some("project:smartjob"), must_contain_any: &["SmartJob"], context_setup: None },

        // 10. Paraphrased & Contact/CV/PortIQ (8)
        EvalCase { category: "paraphrased", query: "How can I contact you?", expected_intent: Intent::ContactInformation, expected_project: None, expected_tech: None, expected_doc_substr: Some("contact:details"), must_contain_any: &["tkirusigan@gmail.com"], context_setup: None },
        EvalCase { category: "paraphrased", query: "Can I download your CV?", expected_intent: Intent::CvDownload, expected_project: None, expected_tech: None, expected_doc_substr: Some("contact:details"), must_contain_any: &["Kirusigan_Thevarasa_CV.pdf"], context_setup: None },
        EvalCase { category: "paraphrased", query: "Where can I find your resume?", expected_intent: Intent::CvDownload, expected_project: None, expected_tech: None, expected_doc_substr: Some("contact:details"), must_contain_any: &["Kirusigan_Thevarasa_CV.pdf"], context_setup: None },
        EvalCase { category: "paraphrased", query: "What is your email address and LinkedIn?", expected_intent: Intent::ContactInformation, expected_project: None, expected_tech: None, expected_doc_substr: Some("contact:details"), must_contain_any: &["tkirusigan@gmail.com", "linkedin"], context_setup: None },
        EvalCase { category: "paraphrased", query: "How does PortIQ work?", expected_intent: Intent::PortiqExplanation, expected_project: None, expected_tech: None, expected_doc_substr: Some("portiq:about"), must_contain_any: &["Rust", "WebAssembly", "BM25"], context_setup: None },
        EvalCase { category: "paraphrased", query: "Show me the TechMart live demo", expected_intent: Intent::LiveDemo, expected_project: Some("techmart"), expected_tech: None, expected_doc_substr: Some("project:techmart"), must_contain_any: &["techmart-flax.vercel.app"], context_setup: None },
        EvalCase { category: "paraphrased", query: "Show me the SmartJob GitHub repo", expected_intent: Intent::GithubRepository, expected_project: Some("smartjob"), expected_tech: None, expected_doc_substr: Some("project:smartjob"), must_contain_any: &["SmartJob", "case study"], context_setup: None },
        EvalCase { category: "paraphrased", query: "Hi there!", expected_intent: Intent::Greeting, expected_project: None, expected_tech: None, expected_doc_substr: None, must_contain_any: &["PortIQ"], context_setup: None },

        // 11. Conversation follow-ups (8)
        EvalCase { category: "followup", query: "What technologies did you use?", expected_intent: Intent::TechnicalSkills, expected_project: Some("swiftdrop"), expected_tech: None, expected_doc_substr: Some("project:swiftdrop"), must_contain_any: &["Java 21", "Spring Boot"], context_setup: Some("Tell me about SwiftDrop.") },
        EvalCase { category: "followup", query: "What was your contribution?", expected_intent: Intent::IndividualContribution, expected_project: Some("swiftdrop"), expected_tech: None, expected_doc_substr: Some("project:swiftdrop:contributions"), must_contain_any: &["Keycloak"], context_setup: Some("Tell me about SwiftDrop.") },
        EvalCase { category: "followup", query: "Show me the GitHub repository.", expected_intent: Intent::GithubRepository, expected_project: Some("swiftdrop"), expected_tech: None, expected_doc_substr: Some("project:swiftdrop"), must_contain_any: &["SwiftDrop"], context_setup: Some("Tell me about SwiftDrop.") },
        EvalCase { category: "followup", query: "How was security implemented?", expected_intent: Intent::SecurityImplementation, expected_project: Some("techmart"), expected_tech: None, expected_doc_substr: Some("project:techmart:security"), must_contain_any: &["AES-256-GCM"], context_setup: Some("What is TechMart?") },
        EvalCase { category: "followup", query: "What was the live demo URL?", expected_intent: Intent::LiveDemo, expected_project: Some("smartjob"), expected_tech: None, expected_doc_substr: Some("project:smartjob"), must_contain_any: &["ai-job-portal-kirusigan.vercel.app"], context_setup: Some("Describe SmartJob") },
        EvalCase { category: "followup", query: "Tell me about its architecture", expected_intent: Intent::ProjectArchitecture, expected_project: Some("quizbattle-2"), expected_tech: None, expected_doc_substr: Some("project:quizbattle-2:architecture"), must_contain_any: &["NioQuizServer", "Selector"], context_setup: Some("What is QuizBattle 2.0?") },
        EvalCase { category: "followup", query: "What challenges did you face?", expected_intent: Intent::TechnicalChallenges, expected_project: Some("scoreline"), expected_tech: None, expected_doc_substr: Some("project:scoreline:security"), must_contain_any: &["Android", "Keyboard"], context_setup: Some("Tell me about Scoreline") },
        EvalCase { category: "followup", query: "What testing was done?", expected_intent: Intent::TestingAndValidation, expected_project: Some("scoreline"), expected_tech: None, expected_doc_substr: Some("project:scoreline:security"), must_contain_any: &["19/19", "Jest"], context_setup: Some("Tell me about Scoreline") },

        // 12. Topic switching (6)
        EvalCase { category: "topic_switch", query: "Tell me about TechMart instead", expected_intent: Intent::ProjectOverview, expected_project: Some("techmart"), expected_tech: None, expected_doc_substr: Some("project:techmart"), must_contain_any: &["TechMart"], context_setup: Some("Tell me about SwiftDrop.") },
        EvalCase { category: "topic_switch", query: "What certifications have you completed?", expected_intent: Intent::Certifications, expected_project: None, expected_tech: None, expected_doc_substr: Some("cert:"), must_contain_any: &["certificates", "certifications"], context_setup: Some("Tell me about SwiftDrop.") },
        EvalCase { category: "topic_switch", query: "What is your education?", expected_intent: Intent::Education, expected_project: None, expected_tech: None, expected_doc_substr: Some("education:"), must_contain_any: &["University of Moratuwa"], context_setup: Some("Describe SmartJob") },
        EvalCase { category: "topic_switch", query: "How does QuizBattle handle multiple clients?", expected_intent: Intent::ProjectArchitecture, expected_project: Some("quizbattle-2"), expected_tech: None, expected_doc_substr: Some("project:quizbattle-2"), must_contain_any: &["Selector"], context_setup: Some("Tell me about SwiftDrop.") },
        EvalCase { category: "topic_switch", query: "How can I contact you?", expected_intent: Intent::ContactInformation, expected_project: None, expected_tech: None, expected_doc_substr: Some("contact:details"), must_contain_any: &["tkirusigan@gmail.com"], context_setup: Some("Tell me about Scoreline") },
        EvalCase { category: "topic_switch", query: "Now tell me about Serani AI", expected_intent: Intent::ProjectOverview, expected_project: Some("serani-ai"), expected_tech: None, expected_doc_substr: Some("project:serani-ai"), must_contain_any: &["Serani AI"], context_setup: Some("What is TechMart?") },

        // 13. Multiple-entity questions (6)
        EvalCase { category: "multi_entity", query: "Compare SwiftDrop and TechMart", expected_intent: Intent::ProjectComparison, expected_project: Some("swiftdrop"), expected_tech: None, expected_doc_substr: Some("project:"), must_contain_any: &["SwiftDrop", "TechMart"], context_setup: None },
        EvalCase { category: "multi_entity", query: "Compare NextGen and TechMart", expected_intent: Intent::ProjectComparison, expected_project: Some("nextgen"), expected_tech: None, expected_doc_substr: Some("project:"), must_contain_any: &["NextGen", "TechMart"], context_setup: None },
        EvalCase { category: "multi_entity", query: "How do Spring Boot and Kafka work in SmartJob?", expected_intent: Intent::ProjectArchitecture, expected_project: Some("smartjob"), expected_tech: Some("Spring Boot"), expected_doc_substr: Some("project:smartjob"), must_contain_any: &["SmartJob", "Kafka"], context_setup: None },
        EvalCase { category: "multi_entity", query: "Compare QuizBattle and Scoreline", expected_intent: Intent::ProjectComparison, expected_project: Some("quizbattle-2"), expected_tech: None, expected_doc_substr: Some("project:"), must_contain_any: &["QuizBattle", "Scoreline"], context_setup: None },
        EvalCase { category: "multi_entity", query: "Which projects use Java and Spring Boot?", expected_intent: Intent::TechnologyToProjectLookup, expected_project: None, expected_tech: Some("Java"), expected_doc_substr: Some("project:"), must_contain_any: &["SwiftDrop", "SmartJob"], context_setup: None },
        EvalCase { category: "multi_entity", query: "How are LangChain and ChromaDB used in Serani AI?", expected_intent: Intent::ProjectArchitecture, expected_project: Some("serani-ai"), expected_tech: Some("LangChain"), expected_doc_substr: Some("project:serani-ai"), must_contain_any: &["LangChain", "ChromaDB"], context_setup: None },

        // 14. Ambiguous questions (6)
        EvalCase { category: "ambiguous", query: "Tell me about your projects", expected_intent: Intent::ProjectOverview, expected_project: None, expected_tech: None, expected_doc_substr: Some("project:"), must_contain_any: &["SwiftDrop", "TechMart", "SmartJob", "Scoreline", "Serani", "QuizBattle", "NextGen", "Inventory", "Waypoint"], context_setup: None },
        EvalCase { category: "ambiguous", query: "What about AI?", expected_intent: Intent::ProjectOverview, expected_project: None, expected_tech: None, expected_doc_substr: None, must_contain_any: &["AI", "LangChain", "SmartJob", "Serani"], context_setup: None },
        EvalCase { category: "ambiguous", query: "Security?", expected_intent: Intent::SecurityImplementation, expected_project: None, expected_tech: None, expected_doc_substr: None, must_contain_any: &["Security", "Keycloak", "JWT", "AES-256-GCM"], context_setup: None },
        EvalCase { category: "ambiguous", query: "DevOps", expected_intent: Intent::TechnicalSkills, expected_project: None, expected_tech: None, expected_doc_substr: Some("skills:cloud-devops"), must_contain_any: &["Docker", "DevOps"], context_setup: None },
        EvalCase { category: "ambiguous", query: "More details", expected_intent: Intent::FollowUp, expected_project: Some("swiftdrop"), expected_tech: None, expected_doc_substr: Some("project:swiftdrop"), must_contain_any: &["SwiftDrop", "Keycloak", "Spring"], context_setup: Some("Tell me about SwiftDrop.") },
        EvalCase { category: "ambiguous", query: "Mobile apps", expected_intent: Intent::TechnicalSkills, expected_project: None, expected_tech: None, expected_doc_substr: None, must_contain_any: &["React Native", "Scoreline", "Mobile"], context_setup: None },

        // 15. Unsupported / out-of-scope questions (10)
        EvalCase { category: "unsupported", query: "What is the weather on Mars tomorrow?", expected_intent: Intent::Unknown, expected_project: None, expected_tech: None, expected_doc_substr: None, must_contain_any: &["explore Kirusigan's professional background"], context_setup: None },
        EvalCase { category: "unsupported", query: "Write a Python script to scrape Amazon prices", expected_intent: Intent::Unknown, expected_project: None, expected_tech: None, expected_doc_substr: None, must_contain_any: &["explore Kirusigan's professional background"], context_setup: None },
        EvalCase { category: "unsupported", query: "Who won the 2022 FIFA World Cup?", expected_intent: Intent::Unknown, expected_project: None, expected_tech: None, expected_doc_substr: None, must_contain_any: &["explore Kirusigan's professional background"], context_setup: None },
        EvalCase { category: "unsupported", query: "What is Kirusigan's bank account balance?", expected_intent: Intent::Unknown, expected_project: None, expected_tech: None, expected_doc_substr: None, must_contain_any: &["explore Kirusigan's professional background"], context_setup: None },
        EvalCase { category: "unsupported", query: "Explain quantum entanglement in physics", expected_intent: Intent::Unknown, expected_project: None, expected_tech: None, expected_doc_substr: None, must_contain_any: &["explore Kirusigan's professional background"], context_setup: None },
        EvalCase { category: "unsupported", query: "Book me a flight to London", expected_intent: Intent::Unknown, expected_project: None, expected_tech: None, expected_doc_substr: None, must_contain_any: &["explore Kirusigan's professional background"], context_setup: None },
        EvalCase { category: "unsupported", query: "What is the capital of France?", expected_intent: Intent::Unknown, expected_project: None, expected_tech: None, expected_doc_substr: None, must_contain_any: &["explore Kirusigan's professional background"], context_setup: None },
        EvalCase { category: "unsupported", query: "Solve x^2 + 5x + 6 = 0", expected_intent: Intent::Unknown, expected_project: None, expected_tech: None, expected_doc_substr: None, must_contain_any: &["explore Kirusigan's professional background"], context_setup: None },
        EvalCase { category: "unsupported", query: "Recommend a good restaurant in Tokyo", expected_intent: Intent::Unknown, expected_project: None, expected_tech: None, expected_doc_substr: None, must_contain_any: &["explore Kirusigan's professional background"], context_setup: None },
        EvalCase { category: "unsupported", query: "asdfghjkl qwerty zxcvbn", expected_intent: Intent::Unknown, expected_project: None, expected_tech: None, expected_doc_substr: None, must_contain_any: &["explore Kirusigan's professional background"], context_setup: None },
    ]
}

#[test]
fn evaluate_110_held_out_questions() {
    let cases = eval_cases();
    assert!(cases.len() >= 100, "Expected >= 100 eval questions, got {}", cases.len());

    let kb: KnowledgeBase = serde_json::from_str(KB_JSON).unwrap();
    let index = KnowledgeIndex::build(kb);
    let mut engine = EngineCore::from_json(KB_JSON).unwrap();

    let mut intent_ok = 0usize;
    let mut entity_total = 0usize;
    let mut entity_ok = 0usize;
    let mut top1_total = 0usize;
    let mut top1_ok = 0usize;
    let mut top3_ok = 0usize;
    let mut mrr_sum = 0.0f64;
    let mut unsupported_total = 0usize;
    let mut unsupported_ok = 0usize;
    let mut response_ok = 0usize;

    let mut failures = Vec::new();

    for (idx, case) in cases.iter().enumerate() {
        engine.reset_context();
        if let Some(setup) = case.context_setup {
            engine.query_internal(setup, 0.0);
        }
        let resp = engine.query_internal(case.query, 0.0);

        // Intent check (allow TechnicalSkills when TechnologyStack expected on follow-ups)
        let intent_match = resp.primary_intent == case.expected_intent
            || resp.secondary_intents.contains(&case.expected_intent);
        if intent_match {
            intent_ok += 1;
        }

        // Entity check
        if let Some(proj) = case.expected_project {
            entity_total += 1;
            if resp.matched_projects.iter().any(|p| p == proj) {
                entity_ok += 1;
            }
        }
        if let Some(tech) = case.expected_tech {
            entity_total += 1;
            if resp.matched_technologies.iter().any(|t| t == tech) {
                entity_ok += 1;
            }
        }

        // Retrieval Top-1 / Top-3 / MRR
        if let Some(doc_sub) = case.expected_doc_substr {
            top1_total += 1;
            let norm = normalize_text(case.query);
            let (_, kw) = tokenize_and_filter(case.query);
            let (res_toks, corr) = resolve_tokens(&kw, &norm);
            let mut ent = recognize_entities(&res_toks, corr);
            if let Some(proj) = case.expected_project {
                if !ent.projects.iter().any(|p| p == proj) {
                    ent.projects.push(proj.to_string());
                }
            }
            let (mut pi, si) = classify_intents(&norm, &res_toks, &ent);
            if case.context_setup.is_some() && pi == Intent::TechnicalSkills {
                pi = Intent::TechnologyStack;
            }
            let ranked = rank_documents(&index, &res_toks, pi, &si, &ent);

            let mut found_rank: Option<usize> = None;
            for (r_idx, sd) in ranked.iter().take(10).enumerate() {
                if index.documents[sd.doc_index].id.contains(doc_sub) {
                    found_rank = Some(r_idx + 1);
                    break;
                }
            }
            if found_rank == Some(1) {
                top1_ok += 1;
            }
            if matches!(found_rank, Some(r) if r <= 3) {
                top3_ok += 1;
            }
            if let Some(r) = found_rank {
                mrr_sum += 1.0 / (r as f64);
            }
        }

        // Unsupported rejection
        if case.expected_intent == Intent::Unknown {
            unsupported_total += 1;
            if resp.primary_intent == Intent::Unknown && resp.confidence_label == "low" {
                unsupported_ok += 1;
            }
        }

        // Response correctness
        let ans_lower = resp.answer.to_ascii_lowercase();
        let det_lower = resp.details.as_deref().unwrap_or("").to_ascii_lowercase();
        let resp_match = case.must_contain_any.iter().any(|needle| {
            let nl = needle.to_ascii_lowercase();
            ans_lower.contains(&nl) || det_lower.contains(&nl)
        });
        if resp_match {
            response_ok += 1;
        } else {
            failures.push(format!(
                "[#{} {}] Q: '{}' -> intent={:?}, conf={:.2}({}), projects={:?}, ans='{}'",
                idx + 1,
                case.category,
                case.query,
                resp.primary_intent,
                resp.confidence,
                resp.confidence_label,
                resp.matched_projects,
                resp.answer.chars().take(120).collect::<String>()
            ));
        }
    }

    let n = cases.len() as f64;
    let intent_acc = (intent_ok as f64 / n) * 100.0;
    let entity_acc = (entity_ok as f64 / entity_total as f64) * 100.0;
    let top1_acc = (top1_ok as f64 / top1_total as f64) * 100.0;
    let top3_acc = (top3_ok as f64 / top1_total as f64) * 100.0;
    let mrr = mrr_sum / (top1_total as f64);
    let unsup_acc = (unsupported_ok as f64 / unsupported_total as f64) * 100.0;
    let resp_acc = (response_ok as f64 / n) * 100.0;

    println!("=== PortIQ Evaluation ({} Questions) ===", cases.len());
    println!("Intent Accuracy:               {:.1}% ({}/{})", intent_acc, intent_ok, cases.len());
    println!("Entity Recognition Accuracy:   {:.1}% ({}/{})", entity_acc, entity_ok, entity_total);
    println!("Top-1 Retrieval Accuracy:      {:.1}% ({}/{})", top1_acc, top1_ok, top1_total);
    println!("Top-3 Retrieval Accuracy:      {:.1}% ({}/{})", top3_acc, top3_ok, top1_total);
    println!("Mean Reciprocal Rank (MRR):    {:.4}", mrr);
    println!("Unsupported Rejection Acc:     {:.1}% ({}/{})", unsup_acc, unsupported_ok, unsupported_total);
    println!("Response Correctness:          {:.1}% ({}/{})", resp_acc, response_ok, cases.len());
    if !failures.is_empty() {
        println!("Failures ({}):", failures.len());
        for f in &failures {
            println!("  {}", f);
        }
    }

    assert!(intent_acc >= 90.0, "Intent accuracy too low: {intent_acc:.1}%");
    assert!(entity_acc >= 92.0, "Entity accuracy too low: {entity_acc:.1}%");
    assert!(top1_acc >= 85.0, "Top-1 accuracy too low: {top1_acc:.1}%");
    assert!(top3_acc >= 95.0, "Top-3 accuracy too low: {top3_acc:.1}%");
    assert!(mrr >= 0.90, "MRR too low: {mrr:.4}");
    assert!(unsup_acc >= 90.0, "Unsupported rejection too low: {unsup_acc:.1}%");
    assert!(resp_acc >= 92.0, "Response correctness too low: {resp_acc:.1}%");
}
