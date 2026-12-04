import profileImg from "../assets/profile.webp";
import type { ProfileData } from "../types/portfolio";

export const PROFILE: ProfileData = {
  fullName: "Kirusigan Thevarasa",
  title: "Software Engineering & DevOps Enthusiast",
  university: "University of Moratuwa",
  degree: "B.Sc. (Hons) in Information Technology",
  location: "Colombo & Jaffna, Sri Lanka",
  availabilityLabel: "Available for Software Engineering & DevOps Internships",
  heroSummary:
    "Information Technology undergraduate at the University of Moratuwa designing full-stack web and mobile applications, event-driven Spring Boot microservices, non-blocking network systems, and containerized CI/CD workflows.",
  aboutParagraphs: [
    "I am an Information Technology undergraduate in the Faculty of Information Technology at the University of Moratuwa (B.Sc. (Hons) in Information Technology, 2023–Present). My coursework and hands-on engineering projects focus on building reliable backend services, clean user interfaces, and automated delivery pipelines.",
    "Across individual and team projects, I work end to end on full-stack web and mobile applications using React, TypeScript, Next.js, React Native, Spring Boot, Node.js, and FastAPI. On the enterprise side, I have built distributed microservices architectures with Spring Cloud Gateway, Eureka service discovery, Apache Kafka, RabbitMQ, gRPC, and Keycloak OAuth 2.0 / RBAC.",
    "I am equally interested in Cloud & DevOps engineering and systems networking—containerizing multi-service platforms with Docker and Docker Compose, automating builds and container releases with GitHub Actions, provisioning infrastructure with Terraform and AWS, and implementing non-blocking Java NIO Selector servers.",
    "In applied AI, I integrate LangChain, LLM APIs (OpenAI and Groq), and vector databases like ChromaDB for context-aware assistants and structured candidate evaluation. I am currently seeking a Software Engineering or DevOps internship where I can contribute to production systems and learn from experienced engineering teams.",
  ],
  focusAreas: [
    {
      title: "Full-Stack & Mobile Engineering",
      description:
        "Type-safe React, Next.js, and React Native interfaces paired with Spring Boot, Node.js, and FastAPI backends.",
    },
    {
      title: "Enterprise & Distributed Systems",
      description:
        "Spring Cloud microservices, Keycloak RBAC, Kafka/RabbitMQ event-driven flows, gRPC, and signed webhooks.",
    },
    {
      title: "Cloud, DevOps & CI/CD",
      description:
        "Multi-container Docker Compose setups, GitHub Actions pipelines, Nginx reverse proxies, AWS, and Terraform.",
    },
    {
      title: "Networking & Applied AI",
      description:
        "Java NIO Selector multiplexed TCP servers alongside LangChain, Groq/OpenAI APIs, and ChromaDB retrieval.",
    },
  ],
  email: "tkirusigan@gmail.com",
  phone: "+94 76 825 3185",
  githubUrl: "https://github.com/kirusigan03",
  githubHandle: "github.com/kirusigan03",
  linkedinUrl: "https://www.linkedin.com/in/kirusigan-thevarasa-8b31502bb",
  portfolioUrl: "https://kirusigan.vercel.app",
  cvPath: "/Kirusigan_Thevarasa_CV.pdf",
  cvFileName: "Kirusigan_Thevarasa_CV.pdf",
  profileImage: profileImg,
  activities: [
    {
      id: "intecs-web-team",
      role: "Web Team Member",
      organization: "INTECS Web & Tech Team · University of Moratuwa",
      description:
        "Contributing to web-related technical initiatives and collaborative student engineering activities.",
    },
    {
      id: "rootcode-hackathon",
      role: "Hackathon Participant",
      organization: "Rootcode Hackathon",
      description:
        "Collaborated on Farm2Route Waypoint, a polyglot microservices delivery planning platform.",
    },
  ],
};
