import swiftdropImg from "../assets/projects/swiftdrop.webp";
import techmartImg from "../assets/projects/techmart.webp";
import smartjobImg from "../assets/projects/smartjob.webp";
import seraniImg from "../assets/projects/serani-ai.webp";
import nextgenImg from "../assets/projects/nextgen.webp";
import waypointImg from "../assets/projects/waypoint.webp";
import scorelineHomeImg from "../assets/projects/scoreline-home.webp";
import scorelineDetailsImg from "../assets/projects/scoreline-team-details.webp";
import scorelineFavouritesImg from "../assets/projects/scoreline-favourites.webp";
import scorelineOfflineImg from "../assets/projects/scoreline-offline.webp";
import portiqDesktopImg from "../assets/projects/portiq-desktop.webp";
import portiqMobileImg from "../assets/projects/portiq-mobile.webp";
import type { Project, ProjectCategory } from "../types/portfolio";

export const PROJECT_CATEGORIES: readonly ("All" | ProjectCategory)[] = [
  "All",
  "Enterprise Applications",
  "Web Applications",
  "Mobile Applications",
  "AI",
  "Networking",
  "DevOps",
];

export const PROJECTS: Project[] = [
  {
    id: "swiftdrop",
    slug: "swiftdrop",
    title: "SwiftDrop (Zentro) – Enterprise Logistics Platform",
    subtitle: "Event-Driven Parcel Delivery & Courier Microservices Platform",
    primaryCategory: "Enterprise Applications",
    categories: ["Enterprise Applications", "Web Applications", "DevOps"],
    featured: true,
    teamType: "Group Project",
    teamScopeNote:
      "Multi-member university enterprise software engineering project; individual contributions below focus on authentication, user/partner management, merchant API integration, API keys, webhooks, and dispatch/gateway work.",
    shortDescription:
      "Event-driven parcel delivery platform with 5 Spring Boot microservices, Spring Cloud Gateway, Keycloak OAuth 2.0/RBAC, Apache Kafka, gRPC, and signed merchant webhooks.",
    overview:
      "SwiftDrop (deployed as Zentro) is an enterprise parcel delivery and courier management platform serving four roles—Customer, Merchant, Courier, and Dispatcher. It handles parcel fee estimation, booking, merchant API order ingestion, courier assignment, proof-of-delivery updates, real-time SSE tracking, and signed webhook notifications.",
    problemStatement:
      "Manual parcel logistics and disconnected e-commerce storefronts suffer from fragmented status visibility, brittle courier assignment, insecure partner credentials, and inconsistent delivery notifications across customers and external merchants.",
    proposedSolution:
      "Architected an isolated domain-microservices backend behind a single Spring Cloud Gateway with database-per-service PostgreSQL schemas, Keycloak OpenID Connect authentication, synchronous gRPC internal validation, transactional outbox Kafka events, and HMAC-SHA256 signed merchant webhooks.",
    features: [
      "Role-isolated portals for Customers, Merchants, Couriers, and Dispatchers plus public unauthenticated tracking via non-guessable tracking numbers",
      "Dynamic zone-based fee estimation, parcel booking, and PDF receipt generation",
      "Merchant self-service onboarding, dispatcher approval lifecycle, API client key provisioning, and signed webhook delivery logs",
      "Real-time parcel lifecycle transitions (CREATED → PICKED_UP → IN_TRANSIT → OUT_FOR_DELIVERY → DELIVERED / FAILED) streamed via Server-Sent Events (SSE)",
      "Transactional outbox pattern with Kafka dead-letter topics and idempotent consumers",
    ],
    techStack: [
      "Java 21",
      "Spring Boot 3",
      "Spring Cloud Gateway",
      "Spring Security",
      "React 18",
      "TypeScript",
      "Tailwind CSS",
      "TanStack Query",
      "PostgreSQL",
      "Supabase",
      "Apache Kafka",
      "gRPC",
      "Keycloak",
      "OAuth 2.0",
      "Docker",
      "Kubernetes",
      "GitHub Actions",
      "Nginx",
      "Prometheus",
      "Grafana",
    ],
    architecture: {
      summary:
        "Browser traffic enters through Nginx and Spring Cloud Gateway (:8080), which enforces JWT validation, rate limiting (Bucket4j), and CORS before routing to five Spring Boot microservices with independent PostgreSQL databases.",
      communicationPatterns: [
        "REST (/api/v1/...) for external clients and merchant order creation",
        "gRPC for low-latency synchronous internal checks across Identity, Parcel, and Dispatch services",
        "Apache Kafka (KRaft) with transactional outbox and .DLT dead-letter topics for async events",
        "Server-Sent Events (SSE) for live tracking status updates",
      ],
      layers: [
        {
          layer: "Edge & Identity",
          components: ["Nginx", "Spring Cloud Gateway", "Keycloak (OIDC + Google Sign-In)"],
          description:
            "Terminates client traffic, validates JWT signatures/issuers/audiences, enforces rate limits, and delegates login/OTP registration.",
        },
        {
          layer: "Domain Microservices (Java 21)",
          components: [
            "S1 Identity & Partner (:8081/:9081)",
            "S2 Parcel & Pricing (:8082/:9082)",
            "S3 Dispatch & Courier (:8083/:9083)",
            "S4 Tracking & Reporting (:8084)",
            "S5 Notification & Integration (:8085)",
          ],
          description:
            "Each bounded context owns its Flyway-migrated PostgreSQL database and communicates synchronously via gRPC or asynchronously via Kafka.",
        },
        {
          layer: "Frontend & Delivery",
          components: ["React 18 + TypeScript SPA", "Docker Compose", "Kubernetes / Helm", "GitHub Actions"],
          description:
            "Strict TypeScript portal UI using in-memory OIDC tokens, containerized with CI/CD checks and Trivy scanning.",
        },
      ],
    },
    individualContributions: [
      "Configured Dockerized Keycloak authentication flows including user login, email OTP registration, Google Sign-In, custom theme pages, JWT claim mapping, and role-based access control (RBAC).",
      "Built Identity & Partner user/courier lifecycle endpoints—including disabled/suspended account enforcement, merchant approval workflow (PENDING/APPROVED/REJECTED/SUSPENDED), and safe courier archival with active-delivery guards.",
      "Contributed to merchant API integration, merchant API client/key management portals, and HMAC-SHA256 signed webhook delivery & dashboard views.",
      "Contributed to Dispatch & Courier workload management, Spring Cloud Gateway routing/JWT security validation, Kafka/gRPC integration, and automated JUnit/Vitest test fixes.",
    ],
    challenges: [
      {
        challenge:
          "Synchronizing merchant approval, disabled account states, and Keycloak roles across decoupled microservices without shared database access.",
        solution:
          "Enforced status checks in S1 Identity & Partner exposed over internal gRPC contracts and mapped authoritative roles into Keycloak JWT claims validated independently at the gateway and downstream services.",
      },
      {
        challenge:
          "Preventing redirect loops, stale auth tokens, and premature timeouts during email OTP registration and role-specific portal sign-in.",
        solution:
          "Sanitized returnTo paths, kept tokens in memory rather than localStorage, adjusted API gateway timeouts for SMTP handshakes, and added explicit 409/403 error boundaries.",
      },
    ],
    securityImplementation: [
      "Zero-trust JWT validation at both Spring Cloud Gateway and every downstream microservice",
      "Keycloak credential management with in-memory browser OIDC tokens (never stored in localStorage)",
      "HMAC-SHA256 signed merchant webhooks enforcing HTTPS-only targets and blocking private/loopback IP ranges",
      "Bucket4j rate limiting and RFC 7807 Problem Details error responses without leaking internal stack traces",
    ],
    testingAndValidation: [
      "JUnit 5, Mockito, and Testcontainers integration tests covering zero-trust JWT checks and merchant lifecycle transitions",
      "Flyway schema validation (hibernate.ddl-auto=validate) across all five service databases",
      "Vitest and React Testing Library regression suites for route permissions, API client handling, and portal views",
    ],
    screenshots: [
      {
        src: swiftdropImg,
        alt: "SwiftDrop parcel delivery landing page with live tracking input",
        caption: "Live deployed SwiftDrop landing page and public tracking search.",
      },
    ],
    githubUrl: "https://github.com/pirathee587/Zentro",
    liveDemoUrl: "https://zentro.jeyakumaranpiratheepan120.workers.dev",
  },
  {
    id: "techmart",
    slug: "techmart",
    title: "TechMart – Integrated E-Commerce Platform",
    subtitle: "Merchant Storefront with Encrypted API Keys & Signed Webhook Sync",
    primaryCategory: "Web Applications",
    categories: ["Web Applications", "Enterprise Applications"],
    featured: true,
    teamType: "Individual Project",
    shortDescription:
      "Full-stack electronics e-commerce storefront integrating external SwiftDrop/Zentro courier APIs with AES-256-GCM secret encryption and HMAC-SHA256 webhook order synchronization.",
    overview:
      "TechMart is a full-stack electronics e-commerce application built with React 19, TypeScript, Express 5, and Supabase PostgreSQL. Beyond storefront browsing and checkout, it serves as an integrated merchant platform that dispatches shipments to the hosted SwiftDrop/Zentro logistics gateway and automatically reconciles order delivery states via signed webhooks.",
    problemStatement:
      "E-commerce stores connecting to third-party logistics gateways must protect merchant API keys at rest, avoid SSRF when configuring gateway URLs, and reliably verify incoming delivery webhooks against tampering and duplicate replay.",
    proposedSolution:
      "Implemented an encrypted merchant settings vault using AES-256-GCM in PostgreSQL, strict HTTPS/public-IP gateway URL validation, SHA-256 hashed DB-backed admin sessions, and a raw-body HMAC-SHA256 webhook receiver with timestamp replay protection and transactional deduplication.",
    features: [
      "Curated electronics catalog across 10+ categories with live search, category filtering, cart management, and checkout",
      "Customer order lookup ('Order Access' / 'My Orders') with real-time delivery status updates synced from SwiftDrop",
      "Protected Merchant Settings portal to configure Zentro/SwiftDrop gateway URLs, zn_live_ API keys, and whsec_ webhook signing secrets",
      "Automatic shipment dispatch to SwiftDrop courier APIs on checkout",
      "Vercel serverless deployment (/api/* routed to Express 5 via api/index.js) backed by Supabase PostgreSQL Transaction Pooler",
    ],
    techStack: [
      "React 19",
      "TypeScript",
      "Vite",
      "Node.js",
      "Express 5",
      "PostgreSQL",
      "Supabase",
      "Vercel",
      "REST APIs",
      "Webhooks",
      "HMAC-SHA256",
    ],
    architecture: {
      summary:
        "A React + TypeScript Vite SPA communicates with an Express 5 serverless backend deployed on Vercel, persisting catalog, order, session, and encrypted merchant settings in Supabase PostgreSQL while exchanging authenticated REST & webhook payloads with SwiftDrop.",
      communicationPatterns: [
        "REST API between React SPA and Express 5 serverless functions",
        "Outbound authenticated HTTPS REST calls to SwiftDrop Merchant Order API using encrypted API keys",
        "Inbound HMAC-SHA256 signed webhooks (/api/webhooks/swiftdrop) for asynchronous order status sync",
      ],
      layers: [
        {
          layer: "Storefront & Admin UI",
          components: ["React 19", "TypeScript", "Vite"],
          description:
            "Responsive product catalog, cart/checkout flow, order tracking, and password-protected Merchant Settings panel.",
        },
        {
          layer: "Serverless API & Security Layer",
          components: ["Express 5 (api/index.js)", "crypto.js (AES-256-GCM + HMAC)", "SSRF URL Validator"],
          description:
            "Handles order creation, outbound logistics booking, raw-body webhook signature verification, and encrypted credential storage.",
        },
        {
          layer: "Data & External Integration",
          components: ["Supabase PostgreSQL (Transaction Pooler)", "SQL Migrations", "SwiftDrop / Zentro Gateway"],
          description:
            "Stores products, orders, order_items, merchant_settings, admin_sessions, and deduplicated webhook_events.",
        },
      ],
    },
    individualContributions: [
      "Designed and implemented the entire React + TypeScript storefront, Express 5 serverless backend, and Supabase SQL migration schema (001_initial_schema.sql, 002_seed_products.sql).",
      "Built external SwiftDrop/Zentro merchant integration with outbound order dispatch and SSRF-safe HTTPS gateway validation (blocking localhost, private IPv4/IPv6, and CGNAT ranges).",
      "Implemented AES-256-GCM encryption for stored merchant API keys and webhook signing secrets plus SHA-256 hashed DB-backed admin sessions.",
      "Implemented raw-body HMAC-SHA256 webhook signature verification, timestamp replay protection, and transactional webhook deduplication for reliable order status synchronization.",
    ],
    challenges: [
      {
        challenge:
          "Ensuring Express JSON body parsing does not alter raw payload bytes before HMAC-SHA256 webhook signature verification on Vercel serverless functions.",
        solution:
          "Captured raw request buffers prior to JSON parsing in the webhook route and verified signatures with timing-safe comparison alongside timestamp window checks.",
      },
      {
        challenge:
          "Preventing duplicate status transitions when external webhook retries arrive concurrently.",
        solution:
          "Persisted processed event identifiers in a transactional webhook_events table with unique constraints so repeated deliveries remain idempotent.",
      },
    ],
    securityImplementation: [
      "AES-256-GCM encryption at rest for ZENTRO_API_KEY and ZENTRO_WEBHOOK_SECRET in PostgreSQL",
      "Raw-body HMAC-SHA256 webhook verification with timingSafeEqual and timestamp replay window enforcement",
      "SSRF protection rejecting non-HTTPS URLs, credentials in URLs, localhost, and private/CGNAT IP ranges",
      "SHA-256 hashed database-backed admin sessions and disabled x-powered-by header",
    ],
    testingAndValidation: [
      "Transactional SQL migration verification (schema_migrations tracking) and SQLite-to-PostgreSQL import tooling",
      "End-to-end verification of live Vercel deployment with SwiftDrop merchant webhook registration",
    ],
    screenshots: [
      {
        src: techmartImg,
        alt: "TechMart e-commerce storefront homepage showing curated electronics and SwiftDrop integration",
        caption: "Live TechMart storefront deployed on Vercel with SwiftDrop delivery integration.",
      },
    ],
    githubUrl: "https://github.com/kirusigan03/TechMart",
    liveDemoUrl: "https://techmart-flax.vercel.app",
  },
  {
    id: "smartjob",
    slug: "smartjob",
    title: "SmartJob – AI Recruitment Platform",
    subtitle: "7-Microservice Job Portal with Kafka Workflows & Groq Resume Matching",
    primaryCategory: "AI",
    categories: ["AI", "Enterprise Applications", "Web Applications", "DevOps"],
    featured: true,
    teamType: "Individual Project",
    shortDescription:
      "Full-stack recruitment platform with 7 Spring Boot microservices, Spring Cloud Gateway, Eureka, Config Server, Apache Kafka, Groq LLM resume scoring, and GitHub Actions CI.",
    overview:
      "SmartJob connects job seekers, employers, and administrators in a distributed microservices platform. Resumes uploaded in PDF, DOC, or DOCX format are parsed server-side and asynchronously evaluated by an AI service via Apache Kafka and Groq LLMs to produce candidate match scores, matched skills, skill gaps, and screening recommendations.",
    problemStatement:
      "Manual resume screening does not scale for growing hiring pipelines, while synchronous LLM calls during job application submission introduce high latency and fragile coupling.",
    proposedSolution:
      "Decoupled application submission from AI resume analysis using three Apache Kafka topics behind Spring Cloud Gateway, Eureka discovery, and centralized Config Server, backed by dedicated PostgreSQL databases and containerized with Docker Compose and GitHub Actions CI.",
    features: [
      "Public job search and filtering plus role-based dashboards for Job Seekers, Employers, and Administrators",
      "Resume upload and server-side text extraction for PDF (Apache PDFBox) and DOC/DOCX (Apache POI) up to 5 MB",
      "Asynchronous candidate evaluation via Kafka producing AI match scores, strengths, skill gaps, and recommendations",
      "Real-time in-app notifications and optional Gmail SMTP email alerts on application and evaluation events",
      "Spring Boot Actuator health diagnostics and GitHub Actions CI/GHCR container build pipeline",
    ],
    techStack: [
      "Java 21",
      "Spring Boot",
      "Spring Cloud",
      "Spring Security",
      "React 18",
      "Redux Toolkit",
      "Tailwind CSS",
      "Vite",
      "PostgreSQL 17",
      "Apache Kafka",
      "Groq AI",
      "Docker",
      "Docker Compose",
      "GitHub Actions",
      "JWT",
      "Maven",
    ],
    architecture: {
      summary:
        "A React + Redux Toolkit frontend communicates via JWT-secured REST requests through Spring Cloud Gateway (:8080) to seven domain services registered with Netflix Eureka (:8761) and configured by Config Server (:8888).",
      communicationPatterns: [
        "REST + JWT through Spring Cloud Gateway",
        "OpenFeign internal service-to-service HTTP calls with internal service key header",
        "Apache Kafka topics: application-submitted, application-status-changed, candidate-evaluated",
      ],
      layers: [
        {
          layer: "Infrastructure & Cloud",
          components: ["API Gateway (:8080)", "Eureka Server (:8761)", "Config Server (:8888)"],
          description: "Central routing, CORS, service discovery, client load balancing, and native config management.",
        },
        {
          layer: "7 Domain Microservices",
          components: [
            "auth-service (:8081)",
            "user-service (:8082)",
            "job-service (:8083)",
            "application-service (:8084)",
            "resume-service (:8085)",
            "notification-service (:8086)",
            "ai-service (:8087)",
          ],
          description: "Each service maintains an isolated PostgreSQL 17 database and participates in Kafka event workflows.",
        },
        {
          layer: "AI, Documents & CI/CD",
          components: ["Apache PDFBox / POI", "Groq Chat Completions API", "GitHub Actions CI", "Docker Compose"],
          description: "Extracts resume text, computes structured LLM evaluations, and automates matrix builds and GHCR image publishing.",
        },
      ],
    },
    individualContributions: [
      "Designed and implemented all 7 Spring Boot microservices, Spring Cloud Gateway, Eureka registry, Config Server, and React + Redux Toolkit frontend.",
      "Implemented JWT authentication and RBAC across JOB_SEEKER, EMPLOYER, and ADMIN roles with internal service-key protection.",
      "Built the 3-topic Kafka event pipeline, Apache PDFBox/POI resume parser, and structured Groq LLM matching integration.",
      "Created multi-service Docker Compose orchestration, JUnit test suites, and GitHub Actions matrix CI/CD workflows publishing images to GHCR.",
    ],
    challenges: [
      {
        challenge:
          "Keeping job application submission fast and resilient even when external LLM APIs experience latency spikes.",
        solution:
          "Persisted the application immediately, emitted an application-submitted Kafka event, and executed resume/job fetching and Groq evaluation asynchronously in ai-service.",
      },
      {
        challenge:
          "Running reliable CI verification across 10 Maven modules that depend on PostgreSQL and Kafka.",
        solution:
          "Configured a GitHub Actions matrix workflow spinning up PostgreSQL 17 and Apache Kafka 3.9.1 service containers with health checks before running mvn -B clean verify.",
      },
    ],
    securityImplementation: [
      "Stateless JWT authentication (jjwt) with BCrypt password hashing and role-based endpoint guards",
      "Internal service-to-service API key validation preventing direct unauthenticated calls to AI/Resume/User internals",
      "File size (5 MB) and document type validation for uploaded resumes",
    ],
    testingAndValidation: [
      "JUnit unit tests across microservices executed in GitHub Actions matrix CI with live PostgreSQL and Kafka containers",
      "Automated frontend ESLint and Vite production build checks on every pull request",
    ],
    screenshots: [
      {
        src: smartjobImg,
        alt: "SmartJob AI-powered recruitment portal search and landing interface",
        caption: "Live SmartJob React frontend deployed on Vercel.",
      },
    ],
    githubUrl: "https://github.com/kirusigan03/AI_Job_Portal",
    liveDemoUrl: "https://ai-job-portal-kirusigan.vercel.app",
  },
  {
    id: "serani-ai",
    slug: "serani-ai",
    title: "Serani AI – Personal Assistant",
    subtitle: "Context-Aware AI Assistant with Persistent Memory for Web & Mobile",
    primaryCategory: "AI",
    categories: ["AI", "Web Applications", "Mobile Applications"],
    featured: true,
    teamType: "Group Project",
    teamScopeNote:
      "Collaborative web and mobile project; individual contributions focused on the AI chatbot interface, LangChain/OpenAI/ChromaDB integration, and Dashboard/Settings/Profile UI.",
    shortDescription:
      "Cross-platform AI personal assistant built with React, React Native, Expo, FastAPI, LangChain, OpenAI API, MongoDB, and ChromaDB vector memory.",
    overview:
      "Serani AI is a web and mobile personal productivity assistant featuring persistent multi-session AI conversations, file uploads, message editing, response analysis, and customizable light/dark user preferences.",
    problemStatement:
      "Standard stateless chat wrappers lose user context across sessions and lack integrated document memory, mobile accessibility, and session management.",
    proposedSolution:
      "Paired a React web client and React Native (Expo) mobile client with a Python FastAPI backend that orchestrates LangChain and OpenAI APIs while indexing conversational context in ChromaDB and storing session metadata in MongoDB.",
    features: [
      "Persistent chat sessions with full conversation history and message editing",
      "Context-aware AI responses backed by ChromaDB vector embeddings and retrieval",
      "File upload support and structured AI response analysis",
      "Responsive Dashboard, Settings, and Profile views with light/dark theme support",
    ],
    techStack: [
      "React",
      "React Native",
      "Expo",
      "Python",
      "FastAPI",
      "LangChain",
      "OpenAI API",
      "ChromaDB",
      "MongoDB",
      "Tailwind CSS",
    ],
    architecture: {
      summary:
        "Web (React) and Mobile (React Native/Expo) interfaces consume FastAPI REST endpoints that coordinate MongoDB session persistence, ChromaDB semantic context retrieval, and LangChain LLM prompts.",
      communicationPatterns: [
        "JSON REST APIs over HTTP between React / Expo clients and FastAPI",
        "Vector similarity queries against ChromaDB for conversational memory augmentation",
      ],
      layers: [
        {
          layer: "Web & Mobile Clients",
          components: ["React + Tailwind CSS", "React Native + Expo"],
          description: "Unified chat experience, Dashboard, Settings, and Profile screens with theme persistence.",
        },
        {
          layer: "AI Orchestration API",
          components: ["Python", "FastAPI", "LangChain", "OpenAI API"],
          description: "Manages prompt chaining, file processing, response analysis, and user preferences.",
        },
        {
          layer: "Persistence & Memory",
          components: ["MongoDB", "ChromaDB"],
          description: "Stores structured conversation threads/users in MongoDB and semantic embeddings in ChromaDB.",
        },
      ],
    },
    individualContributions: [
      "Built the AI chatbot interface supporting persistent chat sessions, conversation history, file uploads, message editing, and AI response analysis.",
      "Integrated OpenAI API and LangChain with ChromaDB vector storage and retrieval for context-aware responses.",
      "Developed responsive Dashboard, Settings, and Profile screens with user preferences and light/dark theme switching.",
      "Connected frontend components to FastAPI REST endpoints for chatbot, user management, and conversation state.",
    ],
    challenges: [
      {
        challenge:
          "Keeping long-running multi-turn conversations relevant without exceeding LLM prompt token limits.",
        solution:
          "Stored conversational embeddings in ChromaDB and retrieved only the most relevant context chunks per turn alongside recent session messages.",
      },
    ],
    securityImplementation: [
      "Server-side storage of OpenAI API credentials inside FastAPI environment configuration (never exposed to browser/mobile bundles)",
      "Scoped conversation and preference queries per authenticated user session",
    ],
    testingAndValidation: [
      "Verified REST endpoints via FastAPI Swagger/OpenAPI docs and Postman across chat, file upload, and profile flows",
      "Tested responsive layouts across web viewports and Expo mobile previews in light and dark modes",
    ],
    screenshots: [
      {
        src: seraniImg,
        alt: "Serani AI web landing page introducing the smart companion features",
        caption: "Serani AI web application landing interface.",
      },
    ],
    githubUrl: "https://github.com/14Jannan/SeraniAI",
  },
  {
    id: "quizbattle-2",
    slug: "quizbattle-2",
    title: "QuizBattle 2.0 – Real-Time Multiplayer Quiz Application",
    subtitle: "Non-Blocking Java NIO Selector TCP Server & JavaFX Arena",
    primaryCategory: "Networking",
    categories: ["Networking"],
    featured: true,
    teamType: "Group Project",
    teamScopeNote:
      "5-member Network Programming team project. I served as Member 2, responsible for the Java NIO Selector non-blocking server, ConcurrentRoomManager, 4 JavaFX lobby/room screens, and 30 integration/concurrency tests.",
    shortDescription:
      "Distributed multiplayer quiz platform in Java 21 + JavaFX featuring a non-blocking java.nio Selector event loop, concurrent room management, UDP LAN discovery, and synchronized scoring.",
    overview:
      "QuizBattle 2.0 is a decoupled client-server multiplayer quiz application built for university Network Programming (IN3111). It replaces naive thread-per-client blocking I/O with a multiplexed Java NIO Selector server supporting concurrent rooms, live player rosters, host migration, LAN discovery, and race-condition-free leaderboards.",
    problemStatement:
      "Traditional blocking ServerSocket designs allocate one thread per connected player, degrading under concurrent multiplayer traffic, while naive TCP socket reads suffer from partial frames and multi-room race conditions.",
    proposedSolution:
      "Built a pluggable transport server defaulting to a single-selector non-blocking NioQuizServer backed by 64 KiB stream frame accumulators, bounded outbound write queues, worker-pool message dispatch, and per-room ReentrantLock registries in ConcurrentRoomManager.",
    features: [
      "Non-blocking multiplexed TCP server on port 5000 (NioQuizServer) handling concurrent players on one Selector event loop",
      "Server-authoritative 6-character room codes (e.g., QB42KD), room capacity guards, and automatic host migration on disconnect",
      "Newline-delimited UTF-8 JSON wire protocol with requestId correlation and 64 KiB frame cap",
      "JavaFX desktop client with Host Dashboard, Create Room, Join Room, Multiplayer Lobby, Timed Arena, and Live Leaderboard",
      "Zero-config UDP LAN server discovery (port 5001) and thread-safe ScoreManager preventing duplicate/late scoring",
    ],
    techStack: [
      "Java 21",
      "Java NIO (Selector)",
      "TCP Sockets",
      "UDP Discovery",
      "JavaFX",
      "Maven",
      "JUnit 5",
      "Multithreading",
    ],
    architecture: {
      summary:
        "Strictly separates network transport (server.nio / server.blocking), protocol framing (protocol), room & game state (server.concurrent / server.game / server.sync), and JavaFX presentation (client.ui) with zero circular dependencies.",
      communicationPatterns: [
        "Non-blocking TCP (ServerSocketChannel / SocketChannel + Selector) with newline-delimited UTF-8 JSON framing",
        "Worker-pool offloading (quizbattle-nio-worker) so game logic never blocks the NIO selector thread",
        "UDP broadcast/datagram probes (port 5001) for automatic LAN room discovery (Member 4 module)",
      ],
      layers: [
        {
          layer: "Java NIO Transport (My Focus)",
          components: ["NioQuizServer", "NioClientSession", "StreamFrameAccumulator"],
          description:
            "Handles OP_ACCEPT, OP_READ frame accumulation, and OP_WRITE bounded ConcurrentLinkedQueue flushing with partial write resumption.",
        },
        {
          layer: "Concurrent Room & Game Engine",
          components: ["ConcurrentRoomManager (My Focus)", "DefaultServerMessageDispatcher", "ScoreManager (Member 5)"],
          description:
            "Per-room ReentrantLock isolation, authoritative 6-char room codes, host migration, 20s question timers, and synchronized scoring.",
        },
        {
          layer: "JavaFX Desktop Client",
          components: ["HostDashboardView", "CreateRoomView", "JoinRoomView", "MultiplayerLobbyView"],
          description:
            "Thread-safe UI updates marshaled via Platform.runLater() for creating/joining rooms and live quiz play.",
        },
      ],
    },
    individualContributions: [
      "Implemented NioQuizServer and NioClientSession using java.nio.channels.Selector, ServerSocketChannel, SocketChannel, and ByteBuffer—handling OP_ACCEPT, OP_READ (with 64 KiB StreamFrameAccumulator), and OP_WRITE with bounded per-client outbound queues and partial-write resumption.",
      "Offloaded parsed frame execution onto an asynchronous worker pool while preserving per-session message ordering and clearing OP_WRITE interest immediately on queue drain to avoid busy-spinning.",
      "Built ConcurrentRoomManager and QuizRoomService using ConcurrentHashMap and per-room ReentrantLock for server-authoritative 6-character room codes, capacity limits, cross-room isolation, empty-room cleanup, and dynamic host migration on disconnect.",
      "Developed four JavaFX UI screens (HostDashboardView, CreateRoomView, JoinRoomView, MultiplayerLobbyView) and authored 30 automated integration and concurrency tests (NioMultiplayerIntegrationTest, ConcurrentRoomManagerTest, FiveClientDemonstrationTest).",
    ],
    challenges: [
      {
        challenge:
          "TCP stream fragmentation and coalesced packets causing split JSON lines or partial socket writes under concurrent load.",
        solution:
          "Paired per-session StreamFrameAccumulator buffers (capped at 64 KiB) for OP_READ with a bounded ConcurrentLinkedQueue<ByteBuffer> and currentOutgoingBuffer state machine for OP_WRITE partial-write resumption.",
      },
      {
        challenge:
          "Preventing busy-spinning on the NIO Selector loop and avoiding cross-room contention when multiple lobbies run concurrently.",
        solution:
          "Cleared OP_WRITE interest as soon as the outbound buffer drained and replaced global locks with fine-grained per-room ReentrantLock instances.",
      },
    ],
    securityImplementation: [
      "Authoritative server-bound ClientSession identity—clients cannot spoof playerId, host privileges, or scores",
      "Strict 64 KiB inbound frame cap preventing memory exhaustion from malformed or unbounded streams",
      "Room-scoped broadcast isolation ensuring messages never leak across concurrent rooms",
    ],
    testingAndValidation: [
      "Full Maven test suite passes: 131 tests run, 0 failures, 0 errors, 0 skipped (mvn -B clean test)",
      "30 dedicated NIO & room tests verifying 5-client concurrency, TCP fragmentation reassembly, unexpected disconnects, and host migration",
      "Verified concurrent scoring safety via multi-threaded stress tests (50–100 concurrent workers)",
    ],
    screenshots: [],
    architecturePreviewNote:
      "Desktop JavaFX + Java NIO application — interactive architecture overview shown below. Desktop UI screenshots can be added once captured locally.",
    githubUrl: "https://github.com/Sathurjanv23/QuizBattle",
  },
  {
    id: "scoreline",
    slug: "scoreline",
    title: "Scoreline – Sports Discovery Mobile Application",
    subtitle: "Offline-First React Native CLI App with Hardware Keychain Security",
    primaryCategory: "Mobile Applications",
    categories: ["Mobile Applications"],
    featured: true,
    teamType: "Individual Project",
    shortDescription:
      "Offline-first React Native + TypeScript sports discovery app integrating TheSportsDB API, RTK Query caching, NetInfo auto-reconnection, hardware Keychain auth, and user-scoped favourites.",
    overview:
      "Scoreline is a cross-platform mobile application built with React Native CLI and TypeScript. Users can authenticate securely, browse sports categories and leagues powered by TheSportsDB, search clubs, inspect club and stadium profiles, save user-scoped favourites, and continue browsing offline using cached snapshots.",
    problemStatement:
      "Mobile sports apps frequently fail on unstable cellular connections, expose tokens in unencrypted AsyncStorage, and mix favourites across user sessions.",
    proposedSolution:
      "Combined Redux Toolkit and RTK Query with AsyncStorage snapshot caching, NetInfo reconnection invalidation, react-native-keychain hardware encryption for tokens, and user-scoped favourite storage keys.",
    features: [
      "Category filtering across Soccer, Basketball, Motorsport, American Football, and Ice Hockey plus league switching and debounced club search",
      "Independent Club Details screens displaying club badges, banners, league, home venue, founding year, and club history",
      "Offline-first persistence with OfflineBanner, cache timestamps, local offline filtering, and automatic RTK Query refresh on reconnection",
      "User-scoped favourites (@scoreline_user_favourites_v1_{username}) preserved across restarts",
      "Persistent Light and Dark theme switching with edge-to-edge Android safe-area and keyboard handling",
    ],
    techStack: [
      "React Native",
      "TypeScript",
      "React 19",
      "Redux Toolkit",
      "RTK Query",
      "React Navigation",
      "React Hook Form",
      "Zod",
      "Android SDK",
      "Jest",
      "ESLint",
    ],
    architecture: {
      summary:
        "Follows a vertical feature-sliced architecture separating auth, sports, favourites, offline, and settings slices from RTK Query APIs and dedicated secure/cache storage adapters.",
      communicationPatterns: [
        "RTK Query with 5-minute cache retention and tag-based invalidation (['Sports', 'Teams', 'TeamDetails'])",
        "TheSportsDB v1 REST API + DummyJSON auth API",
        "NetInfo connectivity listener triggering automatic cache refresh upon network restoration",
      ],
      layers: [
        {
          layer: "Presentation & Navigation",
          components: ["React Navigation (Native Stack + Floating Capsule Tabs)", "Light/Dark ThemeContext"],
          description: "Edge-to-edge mobile UI tested on physical Android hardware (Samsung Galaxy M04).",
        },
        {
          layer: "State & API Caching",
          components: ["Redux Toolkit", "RTK Query (sportsApi, authApi)", "Zod + React Hook Form"],
          description: "Handles typed global slices, request deduplication, field normalization, and form validation.",
        },
        {
          layer: "Storage & Security Boundary",
          components: ["react-native-keychain", "AsyncStorage", "NetInfo"],
          description: "Separates hardware-encrypted auth tokens from non-sensitive offline JSON caches and favourites.",
        },
      ],
    },
    individualContributions: [
      "Built the complete React Native CLI + TypeScript mobile application using vertical feature-sliced organization.",
      "Integrated TheSportsDB public sports API with response field normalization (normalizeTeam) and RTK Query caching.",
      "Implemented Zod-validated authentication with DummyJSON and hardware-encrypted token storage via react-native-keychain.",
      "Implemented user-scoped favourites, AsyncStorage offline snapshot caching, NetInfo reconnection listeners, and persistent Light/Dark themes.",
    ],
    challenges: [
      {
        challenge:
          "Ensuring Android edge-to-edge mode does not obscure form inputs or collide with the floating bottom navigation capsule.",
        solution:
          "Tracked Android Keyboard events alongside useSafeAreaInsets in ScreenContainer and calibrated bottom tab padding.",
      },
      {
        challenge:
          "Delivering smooth scrolling on entry-level Android hardware without native blur shader overhead.",
        solution:
          "Implemented alpha-blended translucent card surfaces instead of expensive real-time blur passes.",
      },
    ],
    securityImplementation: [
      "Access and refresh tokens stored exclusively in platform hardware Keychain / Keystore via react-native-keychain (never in AsyncStorage)",
      "Zod schema validation on authentication inputs and sign-out cleanup wiping Keychain credentials",
    ],
    testingAndValidation: [
      "tsc --noEmit: 0 TypeScript errors; eslint .: 0 lint errors",
      "Jest automated suite: 5 test suites, 19/19 tests passing (authValidation, themePreferences, favouritesReducer, offlineCache, App)",
      "Standalone signed release APK (v1.0.1) built and verified on a physical Samsung Galaxy M04 (Android 14)",
    ],
    screenshots: [
      {
        src: scorelineHomeImg,
        alt: "Scoreline Discover screen on Android showing leagues and clubs",
        caption: "Discover screen with sports filters and clubs (captured on Samsung Galaxy M04).",
        isMobile: true,
      },
      {
        src: scorelineDetailsImg,
        alt: "Scoreline Club Details screen showing club badge, competition, and stadium",
        caption: "Club Details screen with venue metadata and favourites toggle.",
        isMobile: true,
      },
      {
        src: scorelineFavouritesImg,
        alt: "Scoreline Saved Clubs favourites screen",
        caption: "User-scoped Saved Clubs list persisted locally.",
        isMobile: true,
      },
      {
        src: scorelineOfflineImg,
        alt: "Scoreline offline mode banner preserving cached teams",
        caption: "Offline-first banner preserving cached teams and auto-refreshing on reconnect.",
        isMobile: true,
      },
    ],
    githubUrl: "https://github.com/kirusigan03/Scoreline",
    releaseUrl: "https://github.com/kirusigan03/Scoreline/releases/tag/v1.0.1",
  },
  {
    id: "nextgen",
    slug: "nextgen",
    title: "NextGen – E-Commerce Platform",
    subtitle: "Full-Stack MERN Storefront with Stripe Checkout & Admin Analytics",
    primaryCategory: "Web Applications",
    categories: ["Web Applications"],
    featured: false,
    teamType: "Individual Project",
    shortDescription:
      "Full-stack MERN e-commerce platform with Redux Toolkit state management, JWT + bcrypt authentication, Stripe online payments, Cloudinary media storage, and Chart.js admin analytics.",
    overview:
      "NextGen is an end-to-end e-commerce web application built with React, Node.js, Express.js, and MongoDB. It supports storefront browsing, cart and checkout workflows, customer reviews, Stripe online payment processing, Cloudinary image hosting, and an administrative sales analytics dashboard.",
    problemStatement:
      "Building a modern online storefront requires coordinating responsive cart state, secure payment processing, media asset management, and role-protected administrative insights in one cohesive stack.",
    proposedSolution:
      "Implemented a clean MERN architecture using Redux Toolkit on the client, RESTful Express APIs for products, carts, reviews, and orders, Stripe payment intents, Cloudinary asset uploads, and Chart.js analytics visualizations.",
    features: [
      "Product catalog with category navigation, detailed product views, and customer reviews",
      "Persistent shopping cart and global state management using Redux Toolkit",
      "Secure Stripe checkout flow and order tracking",
      "Admin dashboard with Chart.js visualizations for sales and order trends plus Cloudinary product image management",
    ],
    techStack: [
      "React",
      "Node.js",
      "Express.js",
      "MongoDB",
      "Redux Toolkit",
      "Tailwind CSS",
      "Stripe",
      "Cloudinary",
      "Chart.js",
      "JWT",
    ],
    architecture: {
      summary:
        "A React + Redux Toolkit SPA communicates via JWT-authenticated REST endpoints with an Express.js + MongoDB backend that integrates external Stripe payment and Cloudinary storage APIs.",
      communicationPatterns: [
        "RESTful JSON APIs between React client and Express.js server",
        "External SDK integrations with Stripe Payments and Cloudinary CDN",
      ],
      layers: [
        {
          layer: "Frontend Storefront & Admin UI",
          components: ["React", "Redux Toolkit", "Tailwind CSS", "Chart.js"],
          description: "Manages cart, auth, checkout UI, and interactive sales/order analytics charts.",
        },
        {
          layer: "Backend REST API",
          components: ["Node.js", "Express.js", "JWT + bcrypt"],
          description: "Exposes product, user, cart, review, and order routes with role checks.",
        },
        {
          layer: "Database & Media",
          components: ["MongoDB", "Cloudinary", "Stripe"],
          description: "Persists documents, handles cloud image uploads, and processes online payments.",
        },
      ],
    },
    individualContributions: [
      "Built the entire frontend storefront, admin analytics dashboard, and Redux Toolkit state slices.",
      "Developed Express.js REST APIs and MongoDB schemas for products, users, carts, reviews, and orders.",
      "Integrated JWT authentication with bcrypt password hashing, Stripe checkout, and Cloudinary image uploads.",
    ],
    challenges: [
      {
        challenge:
          "Keeping cart totals, stock availability, and order creation synchronized during Stripe checkout.",
        solution:
          "Centralized cart state in Redux Toolkit and validated order line items and totals server-side in Express before confirming payment.",
      },
    ],
    securityImplementation: [
      "Password hashing with bcrypt and stateless JWT-based route authorization",
      "Server-side Stripe payment handling keeping secret keys outside the React bundle",
    ],
    testingAndValidation: [
      "Verified CRUD, auth, cart, and Stripe checkout API routes end-to-end using Postman",
      "Validated responsive storefront and admin dashboard layouts across desktop and mobile screens",
    ],
    screenshots: [
      {
        src: nextgenImg,
        alt: "NextGen e-commerce platform storefront interface",
        caption: "NextGen e-commerce storefront homepage.",
      },
    ],
    githubUrl: "https://github.com/kirusigan03/NextGen",
  },
  {
    id: "inventory-management-system",
    slug: "inventory-management-system",
    title: "Inventory Management System",
    subtitle: "Spring Boot & React Operations Platform with Role-Based Access",
    primaryCategory: "Web Applications",
    categories: ["Web Applications", "Enterprise Applications"],
    featured: false,
    teamType: "Individual Project",
    shortDescription:
      "Full-stack inventory and transaction platform using Spring Boot, Spring Security, JWT, MySQL, Spring Data JPA/Hibernate, React, Vite, and Recharts analytics.",
    overview:
      "The Inventory Management System enables administrators and warehouse managers to manage products, categories, suppliers, purchase orders, sales, and transaction logs through a secured Spring Boot REST API and a React + Vite dashboard.",
    problemStatement:
      "Growing inventory operations require strict auditability of stock inflows/outflows, separation between admin and manager permissions, and clear visibility into sales and purchase history.",
    proposedSolution:
      "Built a layered Spring Boot backend with Spring Data JPA/Hibernate, ModelMapper DTO isolation, and Spring Security JWT RBAC, paired with a React Router + Axios frontend and Recharts transaction dashboards.",
    features: [
      "Product, category, and supplier management with product image upload and storage",
      "Purchase, sales, and immutable transaction history tracking with automatic stock updates",
      "Dashboard analytics powered by Recharts for inventory and transaction trends",
      "Role-based access control separating Administrator and Manager operations",
    ],
    techStack: [
      "Java",
      "Spring Boot",
      "Spring Security",
      "JWT",
      "Spring Data JPA",
      "Hibernate",
      "MySQL",
      "React",
      "Vite",
      "React Router",
      "Axios",
      "Recharts",
      "Maven",
    ],
    architecture: {
      summary:
        "Layered Spring Boot REST architecture (Controller → Service → Repository → MySQL) guarded by Spring Security JWT filters, consumed by a protected React + Axios SPA.",
      communicationPatterns: [
        "JWT Bearer authenticated REST APIs over HTTP",
        "Entity-to-DTO mapping via ModelMapper isolating persistence models from API payloads",
      ],
      layers: [
        {
          layer: "Frontend Client",
          components: ["React", "Vite", "React Router", "Axios", "Recharts"],
          description: "Protected routes, CRUD workflows, image uploads, and Recharts operational charts.",
        },
        {
          layer: "Backend API & Security",
          components: ["Spring Boot", "Spring Security", "JWT", "ModelMapper"],
          description: "Request validation, role enforcement (Admin/Manager), and business transaction logic.",
        },
        {
          layer: "Relational Persistence",
          components: ["Spring Data JPA", "Hibernate", "MySQL"],
          description: "Models relational entities across products, categories, suppliers, and transactions.",
        },
      ],
    },
    individualContributions: [
      "Implemented the full Spring Boot backend including Spring Security JWT filters, role guards, ModelMapper DTOs, and JPA/MySQL entity relationships.",
      "Built the React + Vite frontend with protected React Router navigation, Axios interceptors, image uploads, and Recharts analytics.",
    ],
    challenges: [
      {
        challenge:
          "Preventing entity serialization cycles and over-posting vulnerabilities in bidirectional JPA relationships.",
        solution:
          "Introduced dedicated request/response DTOs mapped via ModelMapper with bean validation at controller boundaries.",
      },
    ],
    securityImplementation: [
      "Spring Security stateless JWT filter chain with role-based authorization for Administrators and Managers",
      "Input validation and DTO boundary isolation preventing direct entity binding",
    ],
    testingAndValidation: [
      "Tested all product, supplier, purchase, sales, and auth endpoints with Postman",
      "Verified relational integrity and stock transaction updates against MySQL",
    ],
    screenshots: [],
    architecturePreviewNote:
      "Full-stack Spring Boot + React system — verified architecture layout shown below. Live UI screenshots can be added once captured.",
    githubUrl: "https://github.com/kirusigan03/IMS",
  },
  {
    id: "farm2route-waypoint",
    slug: "farm2route-waypoint",
    title: "Farm2Route Waypoint – Delivery Planning Platform",
    subtitle: "Polyglot Microservices (.NET, Java, Go) & Constraint-Based Dispatch",
    primaryCategory: "Enterprise Applications",
    categories: ["Enterprise Applications", "Web Applications", "DevOps"],
    featured: false,
    teamType: "Group Project",
    teamScopeNote:
      "Rootcode Hackathon team project; individual contributions focused on the React + TypeScript Dispatcher Dashboard, constraint-based trip planning, RabbitMQ event integration, and Mapbox route visualization.",
    shortDescription:
      "Polyglot microservices delivery platform (.NET 8, Java 21, Go 1.22, React, TypeScript, Supabase PostgreSQL, RabbitMQ, Docker, Mapbox) connecting Store Managers, Dispatchers, Loaders, and Drivers.",
    overview:
      "Farm2Route Waypoint coordinates end-to-end fleet delivery from store order creation to trip planning, vehicle/driver allocation, warehouse loading, and driver arrival tracking across a polyglot microservices backend.",
    problemStatement:
      "Fleet dispatchers must validate overlapping constraints—vehicle weight, volume, temperature suitability, home depot, restricted outlet access, and delivery windows—without manually cross-checking spreadsheets.",
    proposedSolution:
      "Built an interactive Dispatcher Dashboard paired with Java Planning and Go Notification/Delivery services behind a .NET 8 YARP gateway, enforcing multi-constraint allocation rules, publishing RabbitMQ completion/deferral events, and rendering road routes with Mapbox.",
    features: [
      "Four role-specific workflows: Store Manager, Dispatcher, Loader, and Driver",
      "Trip planning enforcing capacity, weight, volume, refrigeration, brand, depot, outlet-access, and delivery-window rules",
      "RabbitMQ asynchronous events for allocation completion and order deferral notifications",
      "Mapbox GL JS road-route visualization for planned trips and driver stops",
      "Containerized deployment behind NGINX reverse proxy and Docker Compose",
    ],
    techStack: [
      "React 18",
      "TypeScript",
      "Vite",
      "Java 21",
      "Spring Boot",
      "C# / .NET 8",
      "Go 1.22",
      "PostgreSQL",
      "Supabase",
      "RabbitMQ",
      "gRPC",
      "WebSocket",
      "Mapbox",
      "Docker",
      "Nginx",
    ],
    architecture: {
      summary:
        "NGINX serves the React/TypeScript SPA and proxies /api traffic to a .NET 8 YARP API Gateway routing across .NET Auth, Java Order & Planning, and Go Loading/Delivery & Notification services backed by Supabase PostgreSQL and RabbitMQ.",
      communicationPatterns: [
        "REST & WebSocket through .NET YARP API Gateway",
        "gRPC with Protocol Buffers across polyglot Java/Go services",
        "RabbitMQ messaging for allocation completion and order deferral notifications",
      ],
      layers: [
        {
          layer: "Frontend & Edge",
          components: ["NGINX", "React 18 + TypeScript", "Mapbox GL JS"],
          description: "Role-based portals, Dispatcher Dashboard, constraint validation UI, and road route maps.",
        },
        {
          layer: "Polyglot Microservices",
          components: [
            ".NET 8 Gateway & Auth",
            "Java 21 Order & Planning Services",
            "Go 1.22 Loading, Delivery & Notification Services",
          ],
          description: "Specialized bounded services communicating via gRPC contracts and RabbitMQ events.",
        },
        {
          layer: "Data & Messaging",
          components: ["Supabase PostgreSQL (PL/pgSQL)", "RabbitMQ", "Docker Compose"],
          description: "Stores operational fleet/order state with SQL migrations and seeded validation scenarios.",
        },
      ],
    },
    individualContributions: [
      "Developed Dispatcher Dashboard features for pending orders, planned trips, deferred orders, and operational summaries in React + TypeScript.",
      "Implemented trip planning workflows validating vehicle capacity, weight, volume, temperature/refrigeration, depot compatibility, delivery windows, and outlet-access constraints.",
      "Integrated RabbitMQ events for allocation completion and order deferral notifications alongside Mapbox road-route visualization.",
    ],
    challenges: [
      {
        challenge:
          "Surfacing clear operational feedback when a vehicle fails one or more overlapping fleet constraints during dispatch.",
        solution:
          "Structured explicit rule-validation responses distinguishing weight, volume, refrigeration, depot, and outlet-access rejections in the Dispatcher UI.",
      },
    ],
    securityImplementation: [
      "Centralized .NET Auth Service enforcing role-scoped access across Store Manager, Dispatcher, Loader, and Driver portals",
      "NGINX reverse proxy isolating backend service ports from public exposure",
    ],
    testingAndValidation: [
      "Docker Compose clean-start verification and seeded fleet validation scenarios (10-vehicle fleet with intentional constraint edge cases)",
    ],
    screenshots: [
      {
        src: waypointImg,
        alt: "Farm2Route Waypoint portal login and route visualization preview",
        caption: "Farm2Route Waypoint portal interface with route visualization.",
      },
    ],
    githubUrl: "https://github.com/pirathee587/Farm2Route_Waypoint",
  },
  {
    id: "portiq",
    slug: "portiq",
    title: "PortIQ – Intelligent Portfolio Assistant",
    subtitle: "AI / NLP / Systems Engineering · Rust & WebAssembly Retrieval Engine",
    primaryCategory: "AI",
    categories: ["AI", "Web Applications"],
    featured: true,
    teamType: "Individual Project",
    shortDescription:
      "Client-side Rust and WebAssembly NLP & hybrid information retrieval engine (BM25 + TF-IDF cosine + fuzzy matching) running in a Web Worker over a build-time portfolio knowledge base.",
    overview:
      "PortIQ (Beyond the Résumé.) is a zero-backend, deterministic natural-language portfolio assistant embedded directly in this website. Rather than calling an external LLM API or using a hardcoded FAQ, it compiles a modular Rust NLP and hybrid retrieval engine to WebAssembly, executes inside a dedicated Web Worker, and grounds every answer in the portfolio's automatically generated knowledge base.",
    problemStatement:
      "Recruiters and technical interviewers often want quick, specific answers—such as individual contributions in group projects, security trade-offs, or technology-to-project mappings—without reading nine full case studies or relying on paid external LLM APIs that risk hallucination.",
    proposedSolution:
      "Built a 17-module Rust information retrieval crate compiled via wasm-pack to WebAssembly and executed off the main thread in a Web Worker. A build-time Node/esbuild script automatically compiles centralized TypeScript portfolio data into 61+ structured knowledge documents so PortIQ stays synchronized on every build.",
    features: [
      "Deterministic NLP pipeline: normalization, tokenization, intent-preserving stop-word filtering, Levenshtein fuzzy typo correction, and domain synonym expansion",
      "Multi-intent classification across 23 intents and entity recognition for projects, technologies, and categories",
      "Hybrid ranking fusing normalized BM25 (k1=1.5, b=0.75), sparse TF-IDF cosine similarity, entity boosts, and intent-category boosts",
      "Session-scoped conversation context resolving follow-up questions while overriding cleanly on explicit topic switches",
      "Lazy-loaded Web Worker execution keeping initial portfolio load fast and guaranteeing zero external API calls",
    ],
    techStack: [
      "Rust",
      "WebAssembly",
      "wasm-bindgen",
      "wasm-pack",
      "Serde",
      "Web Workers",
      "TypeScript",
      "React 18",
      "Tailwind CSS",
      "Vite",
    ],
    architecture: {
      summary:
        "The React chat UI communicates asynchronously with a TypeScript chat service that manages a dedicated Web Worker. Inside the worker, the compiled Rust WebAssembly module builds the inverted index and TF-IDF vectors once at initialization and serves ranked, context-aware responses.",
      communicationPatterns: [
        "Lazy module loading: WASM binary and worker chunk are fetched only when the user opens PortIQ",
        "Typed postMessage RPC between main-thread TypeScript service and Web Worker",
        "Build-time knowledge generation (scripts/generate-knowledge-base.mjs) reading src/data/* directly",
      ],
      layers: [
        {
          layer: "React UI & Chat Service",
          components: ["PortiqAssistant.tsx", "portiqService.ts", "localStorage preferences"],
          description:
            "Accessible responsive chat drawer (320px–1920px), starter/follow-up chips, safe text rendering, and retrieval diagnostics toggle.",
        },
        {
          layer: "Web Worker Runtime",
          components: ["portiq.worker.ts", "portiq-knowledge.json"],
          description:
            "Loads the WebAssembly binary off the main thread, initializes PortiqEngine once, and times query execution.",
        },
        {
          layer: "Rust NLP & Retrieval Core",
          components: ["normalizer/tokenizer/fuzzy/synonyms", "intent & entities", "BM25 + TF-IDF + context + response"],
          description:
            "Performs all text processing, hybrid ranking, confidence gating, and grounded response synthesis inside Rust.",
        },
      ],
    },
    individualContributions: [
      "Designed and implemented the entire 17-module Rust NLP and hybrid retrieval crate (BM25, TF-IDF cosine similarity, Levenshtein fuzzy matching, 23-intent classifier, entity recognizer, and conversation context manager).",
      "Created the automated build-time knowledge base generator (scripts/generate-knowledge-base.mjs) using esbuild to eliminate duplicate data maintenance.",
      "Implemented the Web Worker, TypeScript chat service, and responsive React chat interface with retrieval diagnostics and zero main-thread blocking.",
      "Authored a 116-question held-out evaluation suite in Rust and verified browser performance, memory stability, XSS safety, and responsiveness.",
    ],
    challenges: [
      {
        challenge:
          "Preventing single-token incidental overlaps on out-of-scope questions from passing confidence thresholds.",
        solution:
          "Replaced naive normalized BM25 gating with combined TF-IDF cosine and intent-aware confidence gating, achieving 100% unsupported-question rejection on the held-out evaluation set.",
      },
      {
        challenge:
          "Keeping initial portfolio page load fast while shipping a Rust WebAssembly engine and full knowledge index.",
        solution:
          "Code-split PortiqAssistant with React.lazy and isolated WASM/JSON loading inside a Web Worker initialized only on first open (0 WASM bytes downloaded on initial load).",
      },
    ],
    securityImplementation: [
      "100% client-side execution inside the browser Web Worker with zero external API calls or user telemetry",
      "Strict React text-node rendering (no dangerouslySetInnerHTML) neutralizing XSS payloads and 500-character input caps",
      "Knowledge base strictly scoped to verified public portfolio data—no credentials, private files, or unpublished records",
    ],
    testingAndValidation: [
      "116-question held-out Rust evaluation suite: 90.5% intent accuracy, 98.6% entity accuracy, 86.3% Top-1 / 97.1% Top-3 retrieval, 0.9112 MRR, 100% unsupported rejection, and 100% response correctness",
      "Verified 175.88 kB uncompressed (78.08 kB gzipped) WASM binary, 533 ms cold init (Chrome) / 618 ms (Edge), and 54.7 ms avg / 82.6 ms p95 UI round-trip latency",
      "Verified 0 horizontal overflows and 0 console errors across 320px–1920px Light/Dark and mobile landscape viewports",
    ],
    screenshots: [
      {
        src: portiqDesktopImg,
        alt: "PortIQ assistant open on desktop showing Rust/WASM retrieval diagnostics and SwiftDrop links",
        caption: "PortIQ running in desktop Light mode with retrieval diagnostics (0.3–0.5 ms WASM execution).",
      },
      {
        src: portiqMobileImg,
        alt: "PortIQ assistant on mobile dark mode showing context-resolved follow-up links",
        caption: "PortIQ mobile Dark mode (390px) with context-aware follow-up resolution.",
        isMobile: true,
      },
    ],
    githubUrl: "https://github.com/kirusigan03/Portfolio-",
    liveDemoUrl: "https://kirusigan.vercel.app",
  },
];

export function getProjectBySlug(slug: string | undefined): Project | undefined {
  if (!slug) return undefined;
  return PROJECTS.find((p) => p.slug === slug);
}
