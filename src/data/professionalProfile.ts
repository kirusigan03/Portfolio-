export interface RoleAlignment {
  id: string;
  roleTitle: string;
  summary: string;
  relevantProjectSlugs: string[];
  keyTechnologies: string[];
}

export interface ProfessionalProfileSupplement {
  assistant: {
    name: string;
    subtitle: string;
    tagline: string;
    welcomeMessage: string;
    creator: string;
    nature: string;
    architectureSummary: string;
    privacyGuarantee: string;
  };
  career: {
    desiredRoles: string[];
    careerObjective: string;
    strengths: string[];
    roleAlignments: RoleAlignment[];
    teamCollaborationSummary: string;
    mostChallengingProjectsSummary: string;
  };
  unprovidedInformation: string[];
}

/**
 * Approved supplemental recruiter-oriented metadata that extends src/data/profile.ts
 * without duplicating projects, skills, education, or certifications.
 */
export const PROFESSIONAL_PROFILE_SUPPLEMENT: ProfessionalProfileSupplement = {
  assistant: {
    name: "PortIQ",
    subtitle: "Kirusigan's AI Assistant",
    tagline: "Beyond the Résumé.",
    welcomeMessage:
      "Hi! I'm PortIQ, Kirusigan's AI assistant. I can help you explore his professional background, projects, technical skills, education, certifications and career interests. What would you like to know?",
    creator: "Kirusigan Thevarasa",
    nature:
      "A client-side intelligent portfolio assistant powered by a custom Rust and WebAssembly NLP and hybrid information-retrieval engine (not a generative LLM or external AI API).",
    architectureSummary:
      "PortIQ compiles a custom Rust NLP and hybrid retrieval engine (normalizer, tokenizer, stop-word filter, synonym & Levenshtein fuzzy matcher, query router, BM25, TF-IDF cosine similarity, and session context) to WebAssembly and runs it inside a dedicated browser Web Worker over a build-time JSON knowledge base.",
    privacyGuarantee:
      "All query processing runs 100% locally inside the visitor's browser Web Worker. No chat messages are transmitted to external servers or third-party AI APIs.",
  },
  career: {
    desiredRoles: [
      "Software Engineering Intern",
      "DevOps / Cloud Engineering Intern",
      "Full-Stack / Backend Engineering Intern",
    ],
    careerObjective:
      "Seeking a Software Engineering or DevOps internship where Kirusigan can contribute to production full-stack applications, distributed Java/Spring Boot microservices, containerized CI/CD workflows, and cloud-native infrastructure while learning from experienced engineering teams.",
    strengths: [
      "End-to-end full-stack delivery across React, TypeScript, Next.js, React Native, Spring Boot, Node.js, and FastAPI.",
      "Distributed microservices and enterprise integration using Spring Cloud Gateway, Eureka, Apache Kafka, RabbitMQ, gRPC, and signed HMAC-SHA256 webhooks.",
      "Authentication, authorization, and application security with Keycloak OAuth 2.0 / OIDC, RBAC, Spring Security, and JWT.",
      "Containerization, CI/CD, and cloud workflows with Docker, Docker Compose, GitHub Actions, Nginx, AWS, and Terraform.",
      "Systems and network programming fundamentals demonstrated by a non-blocking Java NIO Selector multiplayer server and a Rust + WebAssembly NLP retrieval engine.",
    ],
    roleAlignments: [
      {
        id: "software-engineering",
        roleTitle: "Software Engineering Internship",
        summary:
          "Demonstrated through full-stack and backend systems including SwiftDrop (Spring Boot microservices + React/TypeScript), TechMart (Node.js/Express + TypeScript e-commerce), SmartJob (AI-assisted hiring platform), QuizBattle 2.0 (Java NIO Selector server), Scoreline (React Native mobile app), and PortIQ (Rust/WASM + React).",
        relevantProjectSlugs: [
          "swiftdrop",
          "techmart",
          "smartjob",
          "quizbattle-2",
          "scoreline",
          "portiq",
        ],
        keyTechnologies: [
          "Java 21",
          "Spring Boot",
          "TypeScript",
          "React",
          "Node.js",
          "PostgreSQL",
          "MongoDB",
          "Rust",
        ],
      },
      {
        id: "devops-cloud",
        roleTitle: "DevOps & Cloud Engineering Internship",
        summary:
          "Demonstrated through multi-container Docker Compose orchestration, Nginx reverse proxying, GitHub Actions CI/CD pipelines, and foundational cloud/IaC practice with AWS and Terraform.",
        relevantProjectSlugs: [
          "swiftdrop",
          "techmart",
          "smartjob",
          "farm2route-waypoint",
          "portiq",
        ],
        keyTechnologies: [
          "Docker",
          "Docker Compose",
          "GitHub Actions",
          "Nginx",
          "AWS",
          "Terraform",
          "Kubernetes",
        ],
      },
    ],
    teamCollaborationSummary:
      "Experienced in both solo end-to-end builds (such as Scoreline, NextGen, and PortIQ) and multi-developer team projects (such as SwiftDrop, SmartJob, QuizBattle 2.0, Inventory Management System, and the Rootcode Hackathon project Farm2Route Waypoint), with clear separation of individual contributions.",
    mostChallengingProjectsSummary:
      "Two standout technical challenges are SwiftDrop (coordinating distributed Spring Boot microservices with Keycloak RBAC, Kafka/RabbitMQ messaging, and HMAC-SHA256 signed webhooks with TechMart) and QuizBattle 2.0 (implementing a single-threaded non-blocking Java NIO Selector server handling concurrent multiplayer TCP connections and custom framing without thread-per-client overhead).",
  },
  unprovidedInformation: [
    "Salary or internship stipend expectations",
    "Exact internship start date and duration availability",
    "Relocation or remote/hybrid work preferences",
    "Prior formal industry employment history",
  ],
};
