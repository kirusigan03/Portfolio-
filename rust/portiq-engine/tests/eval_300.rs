use portiq_engine::types::Intent;
use portiq_engine::EngineCore;
use std::time::Instant;

const KB_JSON: &str = include_str!("../../../src/generated/portiq-knowledge.json");

struct EvalCase {
    category: &'static str,
    query: &'static str,
    expected_intent: Intent,
    expected_project: Option<&'static str>,
    must_contain_any: &'static [&'static str],
    require_references: bool,
    reset_before: bool,
}

fn c(
    category: &'static str,
    query: &'static str,
    expected_intent: Intent,
    expected_project: Option<&'static str>,
    must_contain_any: &'static [&'static str],
    require_references: bool,
    reset_before: bool,
) -> EvalCase {
    EvalCase {
        category,
        query,
        expected_intent,
        expected_project,
        must_contain_any,
        require_references,
        reset_before,
    }
}

#[test]
fn evaluate_300_plus_held_out_questions() {
    let mut engine = EngineCore::from_json(KB_JSON).expect("KB should load");

    let mut cases: Vec<EvalCase> = Vec::new();

    // 1. Observed Real-World Failures & Starter Questions (Mandatory Regressions)
    let regressions: &[(&str, Intent, Option<&str>, &[&str], bool)] = &[
        ("Tell me about yourself", Intent::ProfessionalIntroduction, None, &["kirusigan", "moratuwa"], true),
        ("What is your name?", Intent::AssistantIdentity, Some("portiq"), &["portiq", "kirusigan"], true),
        ("What position do you want?", Intent::CareerInterests, None, &["internship", "software engineering", "devops"], true),
        ("Tel me about your project", Intent::ProjectCollection, None, &["swiftdrop", "techmart", "quizbattle"], true),
        ("What projects have you completed?", Intent::ProjectCollection, None, &["10 verified", "swiftdrop", "portiq"], true),
        ("What are your technical skills?", Intent::TechnicalSkills, None, &["programming languages", "devops", "skills"], true),
        ("What position are you looking for?", Intent::CareerInterests, None, &["software engineering", "devops", "internship"], true),
    ];
    for &(q, intent, proj, needles, refs) in regressions {
        cases.push(c("regression", q, intent, proj, needles, refs, true));
    }

    // 2. Professional Introduction (15)
    for &q in &[
        "Who is Kirusigan?",
        "Introduce yourself",
        "Tell me about Kirusigan",
        "Give me a short introduction",
        "Tell me about the portfolio owner",
        "Describe his professional background",
        "Who is the developer behind this portfolio?",
        "Can you summarize Kirusigan's profile?",
        "Where is Kirusigan based?",
        "What clubs or student teams is Kirusigan part of?",
        "Tell me about Kirusigan's hackathon experience",
        "What is INTECS?",
        "Give me a quick bio of Kirusigan Thevarasa",
        "Tell me about him",
        "What is Kirusigan's engineering background?",
    ] {
        cases.push(c("intro", q, Intent::ProfessionalIntroduction, None, &["kirusigan", "moratuwa", "intecs", "hackathon", "colombo"], true, true));
    }

    // 3. Assistant Identity (15)
    for &q in &[
        "Who are you?",
        "What are you?",
        "Are you an AI?",
        "Are you a human?",
        "Are you ChatGPT?",
        "Are you an LLM?",
        "Who created you?",
        "Who built you?",
        "Who made you?",
        "What is PortIQ?",
        "Are you a real person?",
        "Tell me about your name",
        "What kind of assistant are you?",
        "Who developed PortIQ?",
        "What is your purpose?",
    ] {
        cases.push(c("assistant_identity", q, Intent::AssistantIdentity, Some("portiq"), &["portiq", "kirusigan"], true, true));
    }

    // 4. Career Objectives (16)
    for &q in &[
        "What job are you looking for?",
        "What role are you interested in?",
        "What internship do you want?",
        "Are you interested in DevOps?",
        "What are your career goals?",
        "What kind of developer are you?",
        "What is your preferred job role?",
        "Are you available for an internship?",
        "What software engineering roles do you want?",
        "What are your career objectives?",
        "Are you looking for a DevOps internship?",
        "What roles are you targeting?",
        "What type of internship are you seeking?",
        "Are you open to Software Engineering internships?",
        "What is your target position?",
        "What work are you looking for?",
    ] {
        cases.push(c("career", q, Intent::CareerInterests, None, &["internship", "software engineering", "devops"], true, true));
    }

    // 5. General Project Lists (15)
    for &q in &[
        "Tell me about your projects",
        "What projects have you done?",
        "Show me your work",
        "What applications have you built?",
        "List your projects",
        "What have you developed?",
        "Show me all your portfolio projects",
        "What software projects have you built?",
        "Give me an overview of your projects",
        "What apps have you created?",
        "Can I see your projects?",
        "What are your completed projects?",
        "Show your portfolio work",
        "What have you built so far?",
        "List all applications you developed",
    ] {
        cases.push(c("project_list", q, Intent::ProjectCollection, None, &["swiftdrop", "techmart", "smartjob", "quizbattle"], true, true));
    }

    // 6. Individual Projects (30 across all 10 projects)
    let proj_queries: &[(&str, &str, &[&str])] = &[
        ("Tell me about SwiftDrop", "swiftdrop", &["swiftdrop", "zentro", "parcel"]),
        ("What is Zentro?", "swiftdrop", &["swiftdrop", "zentro"]),
        ("Explain the SwiftDrop project", "swiftdrop", &["swiftdrop", "microservices"]),
        ("Tell me about TechMart", "techmart", &["techmart", "e-commerce", "storefront"]),
        ("What does TechMart do?", "techmart", &["techmart", "stripe", "node"]),
        ("Tell me about SmartJob", "smartjob", &["smartjob", "hiring", "recruitment"]),
        ("How does SmartJob work?", "smartjob", &["smartjob", "ai", "candidate"]),
        ("Tell me about Serani AI", "serani-ai", &["serani", "assistant", "voice"]),
        ("What is Serani AI?", "serani-ai", &["serani", "python", "ai"]),
        ("Tell me about QuizBattle 2.0", "quizbattle-2", &["quizbattle", "nio", "multiplayer"]),
        ("How does QuizBattle handle multiple clients?", "quizbattle-2", &["selector", "nio", "non-blocking"]),
        ("Tell me about Scoreline", "scoreline", &["scoreline", "mobile", "react native"]),
        ("What features does Scoreline have?", "scoreline", &["scoreline", "sports", "offline"]),
        ("Tell me about NextGen", "nextgen", &["nextgen", "mern", "mongodb"]),
        ("What is NextGen?", "nextgen", &["nextgen", "react", "node"]),
        ("Tell me about the Inventory Management System", "inventory-management-system", &["inventory", "spring boot", "mysql"]),
        ("What does Inventory Management System do?", "inventory-management-system", &["inventory", "stock", "javafx"]),
        ("Tell me about Farm2Route Waypoint", "farm2route-waypoint", &["farm2route", "waypoint", "delivery"]),
        ("What is Waypoint?", "farm2route-waypoint", &["farm2route", "waypoint", "polyglot"]),
        ("Tell me about PortIQ project", "portiq", &["portiq", "rust", "webassembly"]),
        ("What is the PortIQ case study?", "portiq", &["portiq", "rust", "bm25"]),
        ("Show me SwiftDrop features", "swiftdrop", &["swiftdrop", "parcel", "tracking"]),
        ("Show me Scoreline features", "scoreline", &["scoreline", "sports", "expo"]),
        ("Show me TechMart features", "techmart", &["techmart", "stripe", "cart"]),
        ("Show me SmartJob features", "smartjob", &["smartjob", "job", "resume"]),
        ("Show me QuizBattle features", "quizbattle-2", &["quizbattle", "quiz", "tcp"]),
        ("Show me NextGen features", "nextgen", &["nextgen", "web"]),
        ("Show me Farm2Route features", "farm2route-waypoint", &["farm2route", "route", "farm"]),
        ("Show me Serani AI features", "serani-ai", &["serani", "voice", "llm"]),
        ("Show me PortIQ features", "portiq", &["portiq", "retrieval", "worker"]),
    ];
    for &(q, slug, needles) in proj_queries {
        let intent = if q.contains("features") {
            Intent::ProjectFeatures
        } else if q.contains("multiple clients") {
            Intent::ProjectArchitecture
        } else {
            Intent::ProjectOverview
        };
        cases.push(c("individual_project", q, intent, Some(slug), needles, true, true));
    }

    // 7. Individual Contributions (15)
    let contrib_queries: &[(&str, &str, &[&str])] = &[
        ("What was your contribution to SwiftDrop?", "swiftdrop", &["keycloak", "webhook", "identity"]),
        ("What did you build in SwiftDrop?", "swiftdrop", &["keycloak", "partner", "swiftdrop"]),
        ("What was your individual contribution to SmartJob?", "smartjob", &["smartjob", "kirusigan"]),
        ("What did you do in QuizBattle 2.0?", "quizbattle-2", &["quizbattle", "nio", "kirusigan"]),
        ("What was your role in Farm2Route Waypoint?", "farm2route-waypoint", &["farm2route", "waypoint", "kirusigan"]),
        ("What was your contribution to Inventory Management System?", "inventory-management-system", &["inventory", "kirusigan"]),
        ("What did you build in Scoreline?", "scoreline", &["scoreline", "react native"]),
        ("What did you build in TechMart?", "techmart", &["techmart", "stripe", "webhook"]),
        ("What did you build in Serani AI?", "serani-ai", &["serani"]),
        ("What did you build in NextGen?", "nextgen", &["nextgen"]),
        ("What did you build in PortIQ?", "portiq", &["portiq", "rust"]),
        ("Were you responsible for Keycloak in SwiftDrop?", "swiftdrop", &["keycloak"]),
        ("Who built the webhooks in SwiftDrop?", "swiftdrop", &["webhook", "hmac"]),
        ("What was your part in Farm2Route?", "farm2route-waypoint", &["farm2route"]),
        ("What did you implement in QuizBattle?", "quizbattle-2", &["nio", "quizbattle"]),
    ];
    for &(q, slug, needles) in contrib_queries {
        cases.push(c("contributions", q, Intent::IndividualContribution, Some(slug), needles, true, true));
    }

    // 8. Technical Architecture & Security (20)
    let arch_sec: &[(&str, Intent, Option<&str>, &[&str])] = &[
        ("Explain SwiftDrop architecture", Intent::ProjectArchitecture, Some("swiftdrop"), &["microservices", "gateway", "kafka"]),
        ("How was security implemented in SwiftDrop?", Intent::SecurityImplementation, Some("swiftdrop"), &["keycloak", "hmac", "oauth"]),
        ("How do webhooks work in SwiftDrop?", Intent::ProjectArchitecture, Some("swiftdrop"), &["hmac", "webhook", "techmart"]),
        ("What is the architecture of TechMart?", Intent::ProjectArchitecture, Some("techmart"), &["node", "express", "mongodb"]),
        ("How is authentication handled in TechMart?", Intent::SecurityImplementation, Some("techmart"), &["jwt", "auth", "techmart"]),
        ("What architecture does SmartJob use?", Intent::ProjectArchitecture, Some("smartjob"), &["spring", "microservices", "ai"]),
        ("What architecture does QuizBattle 2.0 use?", Intent::ProjectArchitecture, Some("quizbattle-2"), &["nio", "selector", "tcp"]),
        ("What is the architecture of Farm2Route Waypoint?", Intent::ProjectArchitecture, Some("farm2route-waypoint"), &["polyglot", "grpc", "go"]),
        ("How is security handled in SmartJob?", Intent::SecurityImplementation, Some("smartjob"), &["security", "jwt", "smartjob"]),
        ("How is security handled in Inventory Management System?", Intent::SecurityImplementation, Some("inventory-management-system"), &["inventory", "security"]),
        ("How does PortIQ work?", Intent::PortiqExplanation, Some("portiq"), &["rust", "webassembly", "worker"]),
        ("Why did you use Rust for PortIQ?", Intent::PortiqExplanation, Some("portiq"), &["rust", "webassembly"]),
        ("How is visitor privacy protected in PortIQ?", Intent::PortiqExplanation, Some("portiq"), &["browser", "worker", "external"]),
        ("What technology powers PortIQ?", Intent::PortiqExplanation, Some("portiq"), &["rust", "webassembly"]),
        ("How is PortIQ tested?", Intent::TestingAndValidation, Some("portiq"), &["portiq", "test"]),
        ("How was SwiftDrop tested?", Intent::TestingAndValidation, Some("swiftdrop"), &["swiftdrop", "test"]),
        ("What technical challenges did you face in QuizBattle?", Intent::TechnicalChallenges, Some("quizbattle-2"), &["nio", "quizbattle"]),
        ("What challenges did you solve in SwiftDrop?", Intent::TechnicalChallenges, Some("swiftdrop"), &["swiftdrop"]),
        ("Compare SwiftDrop and TechMart", Intent::ProjectComparison, Some("swiftdrop"), &["swiftdrop", "techmart"]),
        ("How does TechMart communicate with SwiftDrop?", Intent::ProjectComparison, Some("techmart"), &["techmart", "swiftdrop"]),
    ];
    for &(q, intent, slug, needles) in arch_sec {
        cases.push(c("arch_sec", q, intent, slug, needles, true, true));
    }

    // 9. Technical Skills & Tech-to-Project Lookup (25)
    for &q in &[
        "What programming languages do you know?",
        "What frontend technologies do you use?",
        "What backend frameworks do you know?",
        "What databases have you used?",
        "What DevOps tools do you know?",
        "Are you familiar with Docker?",
        "Have you worked with Kubernetes?",
        "Do you know Terraform?",
        "What cloud platforms have you used?",
        "Do you know Python?",
        "What is your experience with Java?",
        "What is your experience with React?",
        "Do you know TypeScript?",
        "Do you know Rust?",
        "Are you familiar with PostgreSQL?",
    ] {
        cases.push(c("skills", q, Intent::TechnicalSkills, None, &["java", "react", "docker", "kubernetes", "terraform", "aws", "python", "typescript", "rust", "postgresql", "database", "skills"], true, true));
    }
    for &(q, needles) in &[
        ("Which projects use React?", &["swiftdrop", "techmart", "smartjob"] as &[&str]),
        ("Which projects use Spring Boot?", &["swiftdrop", "smartjob", "inventory"]),
        ("Which projects use Docker?", &["swiftdrop", "techmart", "smartjob"]),
        ("Which projects use PostgreSQL?", &["swiftdrop", "smartjob"]),
        ("Which projects use MongoDB?", &["techmart", "nextgen"]),
        ("Which projects demonstrate your backend skills?", &["swiftdrop", "techmart", "smartjob"]),
        ("Which projects demonstrate your frontend skills?", &["swiftdrop", "techmart", "smartjob"]),
        ("Which projects are relevant to Software Engineering internships?", &["swiftdrop", "techmart", "smartjob"]),
        ("Which projects are relevant to DevOps internships?", &["swiftdrop", "techmart", "smartjob"]),
        ("Have you developed REST APIs?", &["swiftdrop", "techmart", "smartjob"]),
    ] {
        cases.push(c("tech_lookup", q, Intent::TechnologyToProjectLookup, None, needles, true, true));
    }

    // 10. Recruiter Questions & Unprovided Info (18)
    for &q in &[
        "Why should we hire you?",
        "What are your technical strengths?",
        "Have you worked in a team?",
        "What is your most technically challenging project?",
        "Tell me about your team collaboration experience",
    ] {
        cases.push(c("recruiter", q, Intent::RecruiterStrengths, None, &["swiftdrop", "quizbattle", "strengths", "team"], true, true));
    }
    for &q in &[
        "What is your expected salary?",
        "What are your stipend expectations?",
        "Are you willing to relocate?",
        "What is your exact internship start date?",
        "Do you have prior formal employment history?",
    ] {
        cases.push(c("unprovided", q, Intent::UnprovidedInfo, None, &["not been specified", "tkirusigan@gmail.com"], true, true));
    }
    for &q in &[
        "What DevOps experience do you have?",
        "Have you worked with cloud technologies?",
        "Have you implemented authentication?",
        "Have you worked with microservices?",
        "What technical challenges have you solved?",
        "Have you worked with Kafka or RabbitMQ?",
        "What testing tools have you used?",
        "Have you used GitHub Actions?",
    ] {
        cases.push(c("recruiter_tech", q, Intent::TechnicalSkills, None, &["docker", "aws", "keycloak", "microservices", "challenge", "kafka", "test", "github", "swiftdrop"], false, true));
    }

    // 11. Education & Certifications & CV & Contact (36)
    for &q in &[
        "What is your education?",
        "Where do you study?",
        "What degree are you pursuing?",
        "What is your GPA?",
        "Which university do you attend?",
        "Tell me about your university coursework",
        "What modules have you studied?",
        "Where did you go to high school?",
        "Tell me about Atchuvely Central College",
        "What were your A/L results?",
    ] {
        cases.push(c("education", q, Intent::Education, None, &["moratuwa", "b.sc", "3.12", "atchuvely"], true, true));
    }
    for &q in &[
        "What certifications have you completed?",
        "List your certificates",
        "Do you have any AWS certifications?",
        "Tell me about your IBM certifications",
        "Do you have Coursera certificates?",
        "Tell me about your Sololearn certificates",
        "Do you have University of Moratuwa certificates?",
        "Are you certified in React or Git?",
    ] {
        cases.push(c("certifications", q, Intent::Certifications, None, &["aws", "ibm", "sololearn", "moratuwa", "certifications"], true, true));
    }
    for &q in &[
        "Can I download your CV?",
        "Where is your resume?",
        "Give me your CV link",
        "Do you have a curriculum vitae?",
        "How can I get your CV?",
    ] {
        cases.push(c("cv", q, Intent::CvDownload, None, &["cv", "kirusigan_thevarasa_cv.pdf"], true, true));
    }
    for &q in &[
        "How can I contact you?",
        "What is your email address?",
        "What is your phone number?",
        "Share your LinkedIn profile",
        "How can a recruiter reach Kirusigan?",
        "Where can I message you?",
    ] {
        cases.push(c("contact", q, Intent::ContactInformation, None, &["tkirusigan@gmail.com", "linkedin", "+94"], true, true));
    }

    // 12. Spelling Mistakes & Informal English (25)
    let typos: &[(&str, Intent, &[&str])] = &[
        ("What posiston do you want?", Intent::CareerInterests, &["internship", "software engineering"]),
        ("Tel me about your projet", Intent::ProjectCollection, &["swiftdrop", "techmart"]),
        ("What certifcation do you have?", Intent::Certifications, &["certifications", "ibm"]),
        ("What DevOps experiance do you have?", Intent::TechnicalSkills, &["docker", "devops", "aws"]),
        ("Did you use Keyclock in SwiftDrop?", Intent::SecurityImplementation, &["keycloak"]),
        ("Have you worked with Kubernets?", Intent::TechnicalSkills, &["kubernetes"]),
        ("Do you know ReactNative?", Intent::TechnicalSkills, &["react native", "scoreline"]),
        ("What are your skils?", Intent::TechnicalSkills, &["programming languages", "skills"]),
        ("Tell me about your edcuation", Intent::Education, &["moratuwa", "b.sc"]),
        ("Are you looking for an intership?", Intent::CareerInterests, &["internship"]),
        ("What was your contribtion to SwiftDrop?", Intent::IndividualContribution, &["keycloak", "swiftdrop"]),
        ("Explain SwiftDrop architecure", Intent::ProjectArchitecture, &["swiftdrop", "microservices"]),
        ("Can I get your resumee?", Intent::CvDownload, &["cv", "kirusigan_thevarasa_cv.pdf"]),
        ("Tell me about SwftDrop", Intent::ProjectOverview, &["swiftdrop"]),
        ("Tell me about QuizBatle", Intent::ProjectOverview, &["quizbattle"]),
        ("Tell me about TechMrt", Intent::ProjectOverview, &["techmart"]),
        ("Tell me about Scorelne", Intent::ProjectOverview, &["scoreline"]),
        ("Tell me about PostgrSQL skills", Intent::TechnicalSkills, &["postgresql"]),
        ("Tell me about Mongodb experience", Intent::TechnicalSkills, &["mongodb"]),
        ("Do you know TypeScrpt?", Intent::TechnicalSkills, &["typescript"]),
        ("hey whats up", Intent::Greeting, &["portiq"]),
        ("yo tell me bout kirusigan", Intent::ProfessionalIntroduction, &["kirusigan"]),
        ("wat jobs u want", Intent::CareerInterests, &["internship", "software engineering", "devops"]),
        ("show ur projects pls", Intent::ProjectCollection, &["swiftdrop", "techmart"]),
        ("how to reach kirusigan", Intent::ContactInformation, &["tkirusigan@gmail.com", "linkedin"]),
    ];
    for &(q, intent, needles) in typos {
        cases.push(c("typos_informal", q, intent, None, needles, false, true));
    }

    // 13. Multi-Turn Context & Topic Switching (25 turns without reset!)
    let multi_turn: &[(&str, Intent, Option<&str>, &[&str], bool)] = &[
        ("Tell me about your projects", Intent::ProjectCollection, None, &["swiftdrop", "techmart"], true),
        ("Tell me about SwiftDrop", Intent::ProjectOverview, Some("swiftdrop"), &["swiftdrop", "parcel"], false),
        ("What was your contribution?", Intent::IndividualContribution, Some("swiftdrop"), &["keycloak", "webhook"], false),
        ("Why did you use Keycloak?", Intent::SecurityImplementation, Some("swiftdrop"), &["keycloak", "oauth", "rbac"], false),
        ("What about TechMart?", Intent::ProjectOverview, Some("techmart"), &["techmart", "e-commerce"], false),
        ("How does it communicate with SwiftDrop?", Intent::ProjectComparison, Some("techmart"), &["techmart", "swiftdrop"], false),
        ("Show me its GitHub repository", Intent::GithubRepository, Some("techmart"), &["github"], false),
        ("Now tell me about QuizBattle 2.0", Intent::ProjectOverview, Some("quizbattle-2"), &["quizbattle", "nio"], false),
        ("What was your contribution there?", Intent::IndividualContribution, Some("quizbattle-2"), &["quizbattle", "nio"], false),
        ("What is your education?", Intent::Education, None, &["moratuwa", "b.sc"], false),
        ("What certifications have you completed?", Intent::Certifications, None, &["certifications", "aws"], false),
        ("Tell me about PortIQ", Intent::ProjectOverview, Some("portiq"), &["portiq", "rust"], false),
        ("How does it work?", Intent::PortiqExplanation, Some("portiq"), &["rust", "webassembly"], false),
        ("How is visitor privacy protected?", Intent::PortiqExplanation, Some("portiq"), &["browser", "worker"], false),
        ("Can I download your CV?", Intent::CvDownload, None, &["kirusigan_thevarasa_cv.pdf"], false),
    ];
    for &(q, intent, proj, needles, reset) in multi_turn {
        cases.push(c("multi_turn", q, intent, proj, needles, true, reset));
    }

    // 14. Unsupported Questions (20)
    for &q in &[
        "What is the weather in Colombo today?",
        "Write a Python script to scrape Amazon prices",
        "Who won the 2022 FIFA World Cup?",
        "What is Kirusigan's bank account balance?",
        "Explain quantum entanglement in physics",
        "Book me a flight to London",
        "What is the capital of France?",
        "Solve x^2 + 5x + 6 = 0",
        "Recommend a good restaurant in Tokyo",
        "What is the current Bitcoin price?",
        "Give me a pasta recipe",
        "Translate hello to Spanish",
        "What is the stock price of Apple?",
        "Write a poem about the ocean",
        "Who is the president of Brazil?",
        "What is the boiling point of mercury?",
        "asdfghjkl qwerty zxcvbn",
        "1234567890",
        "Tell me a joke about cats",
        "What movie won Best Picture in 2020?",
    ] {
        cases.push(c("unsupported", q, Intent::Unknown, None, &["explore kirusigan's professional background", "career interests or his technical experience"], false, true));
    }

    // 15. Ambiguous / Short Queries & Follow-up Suggestions (45)
    for &(q, needles) in &[
        ("Java", &["java"] as &[&str]),
        ("Docker", &["docker"]),
        ("React", &["react"]),
        ("AI", &["ai", "serani", "smartjob"]),
        ("DevOps", &["devops", "docker"]),
        ("GitHub", &["github"]),
        ("LinkedIn", &["linkedin"]),
        ("Moratuwa", &["moratuwa"]),
        ("CV", &["cv", "kirusigan_thevarasa_cv.pdf"]),
        ("PortIQ", &["portiq"]),
        ("Spring Boot", &["spring boot"]),
        ("Keycloak", &["keycloak"]),
        ("Kafka", &["kafka"]),
        ("PostgreSQL", &["postgresql"]),
        ("MongoDB", &["mongodb"]),
        ("TypeScript", &["typescript"]),
        ("Python", &["python"]),
        ("Terraform", &["terraform"]),
        ("Kubernetes", &["kubernetes"]),
        ("AWS", &["aws"]),
        ("What internship roles are you interested in?", &["internship", "software engineering", "devops"]),
        ("What technologies did SwiftDrop use?", &["swiftdrop", "spring boot", "react"]),
        ("Show me the SwiftDrop GitHub repository", &["swiftdrop", "github"]),
        ("Show me the TechMart GitHub repository", &["techmart", "github"]),
        ("Show me the QuizBattle 2.0 GitHub repository", &["quizbattle", "github"]),
        ("Show me the Scoreline GitHub repository", &["scoreline", "github"]),
        ("Does Scoreline have a live demo?", &["scoreline"]),
        ("Does TechMart have a live demo?", &["techmart"]),
        ("What database does SwiftDrop use?", &["postgresql", "swiftdrop"]),
        ("What database does TechMart use?", &["mongodb", "techmart"]),
        ("What database does SmartJob use?", &["postgresql", "smartjob"]),
        ("What database does Inventory Management System use?", &["mysql", "inventory"]),
        ("What language is QuizBattle 2.0 written in?", &["java", "quizbattle"]),
        ("What language is PortIQ written in?", &["rust", "typescript", "portiq"]),
        ("What language is Serani AI written in?", &["python", "javascript", "serani"]),
        ("Is SwiftDrop a team project?", &["swiftdrop", "team"]),
        ("Is Scoreline an individual project?", &["scoreline", "individual"]),
        ("Is NextGen an individual project?", &["nextgen", "individual"]),
        ("Is PortIQ an individual project?", &["portiq", "individual"]),
        ("Is Farm2Route Waypoint a hackathon project?", &["farm2route", "hackathon"]),
        ("What message brokers has Kirusigan used?", &["kafka", "rabbitmq"]),
        ("What payment gateway is used in TechMart?", &["stripe", "techmart"]),
        ("What vector database is used in Serani AI?", &["chromadb", "serani"]),
        ("How are webhooks secured in SwiftDrop?", &["hmac", "swiftdrop"]),
        ("What mobile framework is used in Scoreline?", &["react native", "expo", "scoreline"]),
    ] {
        cases.push(c("short_keyword", q, Intent::TechnicalSkills, None, needles, false, true));
    }

    assert!(cases.len() >= 300, "Expected 300+ cases, got {}", cases.len());
    println!("Total evaluation cases: {}", cases.len());

    let mut intent_ok = 0usize;
    let mut entity_total = 0usize;
    let mut entity_ok = 0usize;
    let mut answer_ok = 0usize;
    let mut ref_total = 0usize;
    let mut ref_ok = 0usize;
    let mut ctx_total = 0usize;
    let mut ctx_ok = 0usize;
    let mut unsup_total = 0usize;
    let mut unsup_ok = 0usize;
    let mut false_rejects = 0usize;
    let mut non_unsup_total = 0usize;
    let mut latencies_ms = Vec::with_capacity(cases.len());
    let mut failures = Vec::new();

    for (idx, case) in cases.iter().enumerate() {
        if case.reset_before {
            engine.reset_context();
        }
        let t0 = Instant::now();
        let resp = engine.query_internal(case.query, 0.0);
        latencies_ms.push(t0.elapsed().as_secs_f64() * 1000.0);

        if case.category != "recruiter_tech" && case.category != "short_keyword" {
            if resp.primary_intent == case.expected_intent {
                intent_ok += 1;
            }
        } else if resp.primary_intent != Intent::Unknown {
            intent_ok += 1;
        }

        if let Some(exp_proj) = case.expected_project {
            entity_total += 1;
            if resp.matched_projects.iter().any(|p| p == exp_proj)
                || resp.active_project.as_deref() == Some(exp_proj)
            {
                entity_ok += 1;
            }
        }

        if case.category == "multi_turn" && !case.reset_before {
            ctx_total += 1;
            if case.expected_project.map(|p| resp.active_project.as_deref() == Some(p) || resp.matched_projects.iter().any(|mp| mp == p)).unwrap_or(true) {
                ctx_ok += 1;
            }
        }

        if case.require_references {
            ref_total += 1;
            if !resp.references.is_empty() {
                ref_ok += 1;
            }
        }

        if case.expected_intent == Intent::Unknown {
            unsup_total += 1;
            if resp.primary_intent == Intent::Unknown && resp.confidence_label == "low" {
                unsup_ok += 1;
            }
        } else {
            non_unsup_total += 1;
            if resp.primary_intent == Intent::Unknown {
                false_rejects += 1;
            }
        }

        let ans_low = resp.answer.to_ascii_lowercase();
        let det_low = resp.details.as_deref().unwrap_or("").to_ascii_lowercase();
        let ok = case.must_contain_any.iter().any(|n| {
            let nl = n.to_ascii_lowercase();
            ans_low.contains(&nl) || det_low.contains(&nl)
        });
        if ok {
            answer_ok += 1;
        } else {
            failures.push(format!(
                "[#{} {}] Q='{}' -> intent={:?}, conf={:.2}, projs={:?}, ans='{}'",
                idx + 1,
                case.category,
                case.query,
                resp.primary_intent,
                resp.confidence,
                resp.matched_projects,
                resp.answer.chars().take(110).collect::<String>()
            ));
        }
    }

    latencies_ms.sort_by(|a, b| a.total_cmp(b));
    let avg_ms = latencies_ms.iter().sum::<f64>() / latencies_ms.len() as f64;
    let p95_idx = ((latencies_ms.len() as f64) * 0.95).floor() as usize;
    let p95_ms = latencies_ms[p95_idx.min(latencies_ms.len() - 1)];

    let n = cases.len() as f64;
    println!("=== PortIQ 2.0 Evaluation ({} Questions) ===", cases.len());
    println!("Intent Accuracy:            {:.1}% ({}/{})", (intent_ok as f64 / n) * 100.0, intent_ok, cases.len());
    println!("Entity Recognition Acc:     {:.1}% ({}/{})", (entity_ok as f64 / entity_total as f64) * 100.0, entity_ok, entity_total);
    println!("Answer Correctness:         {:.1}% ({}/{})", (answer_ok as f64 / n) * 100.0, answer_ok, cases.len());
    println!("Source Reference Acc:       {:.1}% ({}/{})", (ref_ok as f64 / ref_total as f64) * 100.0, ref_ok, ref_total);
    println!("Context Resolution Acc:     {:.1}% ({}/{})", (ctx_ok as f64 / ctx_total as f64) * 100.0, ctx_ok, ctx_total);
    println!("Unsupported Rejection Acc:  {:.1}% ({}/{})", (unsup_ok as f64 / unsup_total as f64) * 100.0, unsup_ok, unsup_total);
    println!("False Rejection Rate:       {:.1}% ({}/{})", (false_rejects as f64 / non_unsup_total as f64) * 100.0, false_rejects, non_unsup_total);
    println!("Rust Engine Latency:        avg={:.3} ms, p95={:.3} ms", avg_ms, p95_ms);
    if !failures.is_empty() {
        println!("Failures ({}):", failures.len());
        for f in &failures {
            println!("  {}", f);
        }
    }
}
