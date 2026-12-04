# Kirusigan Thevarasa — Software Engineering & DevOps Portfolio & PortIQ AI Assistant

**Live Portfolio:** [https://kirusigan.vercel.app/](https://kirusigan.vercel.app/)  
**Repository:** [https://github.com/kirusigan03/Portfolio-](https://github.com/kirusigan03/Portfolio-)  
**Assistant:** **PortIQ** (*Kirusigan's AI Assistant* — *Beyond the Résumé.*)

---

## Table of Contents

1. [Project Introduction](#1-project-introduction)
2. [Portfolio Features](#2-portfolio-features)
3. [PortIQ AI Overview](#3-portiq-ai-overview)
4. [Natural Language Processing (NLP)](#4-natural-language-processing-nlp)
5. [Information Retrieval Algorithms](#5-information-retrieval-algorithms)
6. [Intelligent Query Routing](#6-intelligent-query-routing)
7. [Knowledge Base Architecture](#7-knowledge-base-architecture)
8. [Conversation Context](#8-conversation-context)
9. [Confidence Scoring & Response Construction](#9-confidence-scoring--response-construction)
10. [Why Rust & WebAssembly?](#10-why-rust--webassembly)
11. [Web Worker Architecture](#11-web-worker-architecture)
12. [Complete System Architecture](#12-complete-system-architecture)
13. [AI Processing Pipeline](#13-ai-processing-pipeline)
14. [PortIQ vs Traditional Chatbots vs LLM-Based RAG](#14-portiq-vs-traditional-chatbots-vs-llm-based-rag)
15. [Privacy & Security](#15-privacy--security)
16. [Performance & Optimization](#16-performance--optimization)
17. [Testing & Evaluation](#17-testing--evaluation)
18. [Project Structure](#18-project-structure)
19. [Technology Stack](#19-technology-stack)
20. [Local Development Setup](#20-local-development-setup)
21. [Deployment & CI/CD](#21-deployment--cicd)
22. [Screenshots](#22-screenshots)
23. [Known Limitations](#23-known-limitations)
24. [Future Improvements](#24-future-improvements)

For deeper implementation details, see [docs/PORTIQ_ARCHITECTURE.md](docs/PORTIQ_ARCHITECTURE.md).

---

## 1. Project Introduction

This repository powers the personal Software Engineering and DevOps portfolio of **Kirusigan Thevarasa** (B.Sc. (Hons) in Information Technology undergraduate at the University of Moratuwa) alongside **PortIQ**, a custom client-side intelligent portfolio assistant.

Recruiters and technical interviewers rarely have time to read ten multi-section project case studies to verify specific questions—such as *"What was Kirusigan's individual contribution to SwiftDrop?"*, *"Which projects demonstrate backend or frontend skills?"*, or *"Is he interested in DevOps internships?"*. Generic FAQ chatbots fail on paraphrased or misspelled queries, while external LLM APIs introduce recurring API costs, latency, server-side key management, and hallucination risks.

**PortIQ** solves this by embedding a deterministic **Rust + WebAssembly NLP and hybrid information-retrieval engine** directly in the visitor's browser, grounded in a single-source-of-truth knowledge base generated at build time from the portfolio's TypeScript data modules.

---

## 2. Portfolio Features

### Implemented Features
- **Responsive Portfolio Layout:** Mobile-first design verified across `320px` to `1920px` viewports with Light, Dark, and System themes.
- **Project Showcases & Case Studies:** 10 verified engineering projects (including SwiftDrop/Zentro, TechMart, SmartJob, Serani AI, QuizBattle 2.0, Scoreline, NextGen, Inventory Management System, Farm2Route Waypoint, and PortIQ) with dedicated `/projects/:slug` pages detailing architecture, security, testing, and verified individual contributions.
- **Categorized Technical Skills:** Distinguishes project-proven experience from technologies currently being learned (e.g., AWS, Terraform, Kubernetes).
- **Education & Coursework:** University of Moratuwa B.Sc. (Hons) in IT modules, GPA, and G.C.E. A/L record.
- **Certifications:** Interactive certificate viewer modal (PDF & image preview) and official credential verification links where supported.
- **CV Download:** Direct PDF download (`/Kirusigan_Thevarasa_CV.pdf`).
- **Contact Form:** Validated contact form backed by a Vercel serverless endpoint (`/api/contact`) with spam honeypot, rate limiting, and `Reply-To` delivery to `tkirusigan@gmail.com`.
- **PortIQ AI Assistant:** Lazy-loaded, Web Worker-isolated Rust/WASM assistant with custom geometric SVG branding, starter cards, copyable responses, expandable technical details, source reference chips, and contextual follow-up suggestions.

### Future Improvements (Not Yet Implemented)
- Multilingual query support, automated nightly CI browser benchmarks, and expanded certificate/demo attachments pending user-supplied artifacts (see [docs/MISSING_INFORMATION_REPORT.md](docs/MISSING_INFORMATION_REPORT.md)).

---

## 3. PortIQ AI Overview

PortIQ is a **client-side, retrieval-based intelligent portfolio assistant**. It is an AI/NLP-oriented information retrieval system rather than a trained neural generative language model: **it does not call any external LLM or generative AI API**.

PortIQ:
- Normalizes and tokenizes natural-language questions, handling informal English, possessives, singular/plural forms, and spelling mistakes.
- Classifies user intent across **27 structured intents** and recognizes project, technology, and category entities.
- Routes factual profile, career, collection, and certificate queries directly while using **BM25 + TF-IDF cosine similarity** for detailed technical retrieval.
- Tracks **session-scoped conversation context** (active project, active technology, multi-project integration questions, and topic switching).
- Constructs concise, grounded responses with relevant source reference links and contextual follow-up suggestions.
- Distinguishes unclear, incomplete, unprovided, and out-of-scope questions without fabricating answers.

---

## 4. Natural Language Processing (NLP)

All NLP processing executes in Rust (`rust/portiq-engine/src/`) compiled to WebAssembly:

### Text Normalization (`normalizer.rs`)
- Lowercases text, converts smart apostrophes/dashes, expands `&` to `and`, separates `/`, `-`, `_` into spaces while preserving technical tokens (`2.0`, `next.js`, `c#`), collapses whitespace, and strips trailing possessive `'s` via `clean_token`.

### Tokenization (`tokenizer.rs`)
- Splits normalized text on whitespace and applies `clean_token`.
- **Example:** `"What was Kirusigan's contribution to SwiftDrop?"` → raw tokens `["what", "was", "kirusigan", "contribution", "to", "swiftdrop"]`.

### Stopword Processing (`stopwords.rs`)
- Filters low-signal filler words (`"a"`, `"the"`, `"is"`, `"was"`, `"to"`, `"for"`, `"tell"`, `"show"`) while **preserving** question words (`"what"`, `"how"`, `"why"`, `"who"`, `"which"`, `"where"`), negation (`"not"`, `"no"`, `"without"`), and short technical tokens (`"c"`, `"go"`, `"ai"`, `"ui"`, `"cv"`).

### Synonym & Alias Resolution (`synonyms.rs`)
- Maps domain aliases and abbreviations to canonical tokens (e.g., `"zentro"` → `"swiftdrop"`, `"postgres"`/`"psql"` → `"postgresql"`, `"k8s"` → `"kubernetes"`, `"wasm"` → `"webassembly"`, `"ims"` → `"inventory"`, `"broker"`/`"brokers"` → `"kafka"`).
- Expands multi-word compounds before scoring (`"swift drop"` → `"swiftdrop"`, `"spring boot"` → `"spring-boot"`, `"java nio"` → `"java-nio"`, `"rest api"` → `"rest-api"`, `"message brokers"` → `"kafka"`).

### Fuzzy Matching (`fuzzy.rs`)
- Uses **Levenshtein edit distance** (minimum single-character insertions, deletions, and substitutions) plus a repeat-character squeeze pass (`"possistents"` → `"posistents"`) against `CANONICAL_VOCAB`.
- **Adaptive thresholds** prevent aggressive over-correction: tokens `< 4` chars are never fuzzy-matched (short high-frequency typos like `"tel"` → `"tell"` are handled explicitly in `map_synonym`), tokens `4–7` chars allow edit distance `1`, tokens `8+` chars allow edit distance `2`, and squeezed `8+` char tokens sharing a 3-character prefix allow distance `3`.
- **Verified tested examples:**
  - `posistens` → `positions`
  - `possistents` → `positions`
  - `posiston` → `position`
  - `projet` → `project`
  - `Keyclock` → `keycloak`
  - `Kubernets` → `kubernetes`

### Intent Classification (`intent.rs`)
- Uses **deterministic rule-based query routing and weighted keyword/phrase signals** (not a trained ML classifier) across **27 intents**: `Greeting`, `AssistantIdentity`, `ProfessionalIntroduction`, `CareerInterests`, `RecruiterStrengths`, `UnprovidedInfo`, `ProjectCollection`, `ProjectOverview`, `ProjectFeatures`, `ProjectArchitecture`, `IndividualContribution`, `TechnologyStack`, `TechnicalSkills`, `SecurityImplementation`, `TestingAndValidation`, `TechnicalChallenges`, `Education`, `Certifications`, `ProjectComparison`, `TechnologyToProjectLookup`, `GithubRepository`, `LiveDemo`, `CvDownload`, `ContactInformation`, `PortiqExplanation`, `FollowUp`, and `Unknown`.

### Entity Recognition (`entities.rs`)
- Uses **dictionary-based entity matching** (not neural NER) over resolved tokens to extract:
  - **Projects:** `swiftdrop` (including alias `zentro`), `techmart`, `smartjob`, `serani-ai`, `quizbattle-2`, `scoreline`, `nextgen`, `inventory-management-system`, `farm2route-waypoint`, `portiq`.
  - **Technologies:** 50+ verified stack entries (`Java`, `Java NIO`, `Rust`, `WebAssembly`, `TypeScript`, `React`, `React Native`, `Spring Boot`, `Keycloak`, `Apache Kafka`, `RabbitMQ`, `PostgreSQL`, `MongoDB`, `Docker`, `Kubernetes`, `Terraform`, `AWS`, etc.).
  - **Categories:** `DevOps`, `Backend`, `Frontend`, `Databases`, `Mobile Applications`, `Networking`, `AI`, `Enterprise Applications`.

---

## 5. Information Retrieval Algorithms

### BM25 (`bm25.rs`)
Okapi BM25 scores each document $D$ for query terms $q_1, \dots, q_n$ using term frequency saturation and document-length normalization:

$$\text{BM25}(D, Q) = \sum_{i=1}^{n} \text{IDF}(q_i) \cdot \frac{f(q_i, D) \cdot (k_1 + 1)}{f(q_i, D) + k_1 \cdot \left(1 - b + b \cdot \frac{|D|}{\text{avgdl}}\right)}$$

- **Actual parameters in `bm25.rs`:** $k_1 = 1.5$, $b = 0.75$, and $\text{IDF}(q) = \ln\left(\frac{N - n(q) + 0.5}{n(q) + 0.5} + 1\right)$.

### TF-IDF (`tfidf.rs`)
Each document and query is represented as a sparse term vector with sublinear TF and smoothed IDF:

$$\text{tf}(t, D) = 1 + \ln(f(t, D)), \qquad \text{idf}(t) = \ln\left(\frac{N + 1}{\text{df}(t) + 1}\right) + 1$$

### Cosine Similarity (`similarity.rs`)
Compares normalized sparse query vector $\vec{q}$ and document vector $\vec{d}$:

$$\cos(\vec{q}, \vec{d}) = \frac{\vec{q} \cdot \vec{d}}{\|\vec{q}\| \, \|\vec{d}\|}$$

*Worked example:* If query `"keycloak hmac"` has normalized weights $(0.7, 0.7)$ and a document vector has $(0.6, 0.6)$ on those terms (and $0$ elsewhere in the overlap), $\cos = 0.7(0.6) + 0.7(0.6) = 0.84$, whereas an unrelated document scores $0.0$.

### Hybrid Ranking (`ranking.rs`)
PortIQ fuses four normalized signals using fixed weights verified in `ranking.rs`:

$$\text{score} = 0.35 \cdot \text{BM25}_{\text{norm}} + 0.20 \cdot \text{TFIDF}_{\cos} + 0.23 \cdot \text{EntityBoost} + 0.22 \cdot \text{IntentBoost}$$

*(With an additional $+0.18$ tie-breaker on `education:uom-bsc-it` for general `Education` queries not targeting high school.)* Combining lexical saturation (BM25), rare-term vector similarity (TF-IDF), exact entity matching, and intent-category alignment prevents short documents or incidental keyword overlaps from outranking the intended section.

---

## 6. Intelligent Query Routing

Not every question should go through generic document ranking. PortIQ's routing layer (`intent.rs` → `response.rs`) routes:
- **Assistant Identity** (`"What is your name?"`, `"Are you an AI?"`) → curated PortIQ identity record.
- **Professional Profile & Career** (`"Tell me about yourself"`, `"What positions does he want?"`) → `profile:intro`, `profile:career`, `profile:strengths`.
- **Project Collections** (`"Tel me about your project"`, `"Show your portfolio work"`) → complete 10-project summary preserving portfolio ordering (with PortIQ last).
- **Category / Technology Lookups** (`"Which projects use React?"`, `"Which projects demonstrate your frontend skills?"`) → metadata & stack filtering across all project overviews.
- **Certificates** (`"Are you AWS Certified?"`, `"When was your Python certificate issued?"`) → targeted certification records distinguishing course completion/participation from exam-based credentials.
- **Technical Deep Dives** → hybrid BM25 + TF-IDF ranking across granular `overview`, `contributions`, `architecture`, and `security-testing` documents.

---

## 7. Knowledge Base Architecture

- **Single Source of Truth:** `scripts/generate-knowledge-base.mjs` bundles `src/data/profile.ts`, `src/data/professionalProfile.ts`, `src/data/projects.ts`, `src/data/skills.ts`, `src/data/education.ts`, and `src/data/certifications.ts` using `esbuild` on every `prebuild` / `generate:kb`.
- **Generated Corpus:** Currently compiles **67 structured `KnowledgeDocument` records** into `src/generated/portiq-knowledge.json`, each carrying `id`, `title`, `category`, `content`, `keywords`, `related_entities`, `source_reference`, `internal_url`, and `external_url`.
- PortIQ retrieves exclusively from this curated public portfolio corpus—never from the open internet.

---

## 8. Conversation Context

`context.rs` maintains a bounded 8-turn `ConversationContext` tracking `active_project`, `active_technology`, and `last_intent`:
- **Tested multi-turn example (`lib.rs` & browser integration):**
  1. **User:** `"Tell me about SwiftDrop."` → PortIQ returns the SwiftDrop overview and sets `active_project = "swiftdrop"`.
  2. **User:** `"What was your contribution?"` → Context resolves `used_context = true` for `swiftdrop`, returning Kirusigan's verified Keycloak, Identity/Partner service, and HMAC-SHA256 webhook contributions.
  3. **User:** `"What about TechMart?"` → Switches `active_project` cleanly to `"techmart"`.
  4. **User:** `"How does it communicate with SwiftDrop?"` → Merges active `techmart` with mentioned `swiftdrop` to explain the REST + HMAC-SHA256 webhook integration.
- Standalone topics (`Education`, `Certifications`, `ProfessionalIntroduction`, `ProjectCollection`) bypass and clear `active_project` to prevent context contamination, and clicking **New conversation** calls `resetContext()`.

---

## 9. Confidence Scoring & Response Construction

- `confidence.rs` distinguishes routed profile/collection intents (which receive structured confidence floors `0.72–0.96` even when phrasing uses few project keywords) from `Intent::Unknown` (`0.18`, `"low"`).
- `response.rs` constructs concise primary answers (`first_sentences` or structured bullets), places deeper technical detail behind the **Expand technical details** toggle, attaches only supporting `references`, generates up to 3 context-aware `follow_up_suggestions`, and uses natural, non-repetitive clarification/fallback responses for unclear, incomplete, unprovided, or out-of-scope queries.

---

## 10. Why Rust & WebAssembly?

- **Rust:** Strong type safety (`Intent` enums, `Serde` deserialization), zero garbage-collection pauses during index construction and scoring, clean modular unit/integration testing (`cargo test`), and first-class `wasm32-unknown-unknown` compilation.
- **WebAssembly (`wasm-bindgen` + `wasm-pack`):** Compiles `rust/portiq-engine` to a single `.wasm` module (`src/wasm/portiq-engine/portiq_engine_bg.wasm`) invoked asynchronously from JavaScript only when the user opens PortIQ.

---

## 11. Web Worker Architecture

`src/services/portiqService.ts` spawns `src/workers/portiq.worker.ts` lazily on first chat open, keeping the main React UI thread completely unblocked:
- Requests (`init`, `ask`, `reset`) are correlated via incremental message IDs in a pending `Map`.
- `ensureEngine()` initializes the WASM module and parses `portiq-knowledge.json` once per session.
- Worker errors or WASM load failures reject pending promises cleanly and render an accessible error alert in the chat UI.

---

## 12. Complete System Architecture

```mermaid
flowchart LR
  subgraph BuildTime["Build-Time Knowledge Generation (prebuild)"]
    D["Centralized Portfolio Data\nsrc/data/*"] --> G["Knowledge Base Generator\nscripts/generate-knowledge-base.mjs"]
    G --> KB["Browser Knowledge Base\nsrc/generated/portiq-knowledge.json (67 docs)"]
  end

  subgraph Browser["Visitor Browser (100% Local PortIQ Execution)"]
    V["Visitor"] --> UI["React Chat Interface\nPortiqAssistant.tsx"]
    UI --> SVC["TypeScript Chat Service\nportiqService.ts"]
    SVC <-->|"Typed postMessage RPC"| W["Web Worker\nportiq.worker.ts"]
    KB --> W
    W --> WASM["Rust WebAssembly Engine\nportiq_engine_bg.wasm"]
    WASM --> NLP["NLP Pipeline\nnormalizer · tokenizer · fuzzy · synonyms"]
    NLP --> ROUTE["Query Router & Context\nintent · entities · context"]
    ROUTE --> RET["Structured Lookup / Hybrid Retrieval\nBM25 + TF-IDF Cosine"]
    RET --> CONF["Confidence Scoring & Response Builder"]
    CONF --> UI
  end

  subgraph ContactSystem["Separate Contact Email System"]
    CF["Contact Form\nContactSection.tsx"] -->|"POST /api/contact"| API["Vercel Serverless Function\napi/contact.ts"]
    API -->|"Server-side RESEND_API_KEY"| RESEND["Resend Email API -> tkirusigan@gmail.com"]
  end
```

---

## 13. AI Processing Pipeline

```mermaid
flowchart TD
  Q["1. User Question"] --> VAL["2. Input Validation & 500-char Cap"]
  VAL --> NORM["3. Text Normalization (lowercase, possessives)"]
  NORM --> TOK["4. Tokenization & Stopword Filtering"]
  TOK --> TYPO["5. Synonym Expansion & Levenshtein Fuzzy Matching"]
  TYPO --> ENT["6. Dictionary Entity Recognition"]
  ENT --> INT["7. Query Routing & Intent Classification"]
  INT --> CTX["8. Conversation Context Resolution"]
  CTX --> BRANCH{"9. Route Strategy"}
  BRANCH -->|"Identity / Career / Collection / Certs"| STRUCT["10a. Structured Field / Collection Lookup"]
  BRANCH -->|"Technical / Architecture / Security"| HYB["10b. Hybrid Retrieval (BM25 + TF-IDF + Boosts)"]
  STRUCT --> CONF["11. Confidence Evaluation"]
  HYB --> CONF
  CONF --> RESP["12. Response Construction or Clarification"]
  RESP --> REFS["13. Supporting Source Reference & Follow-Up Selection"]
  REFS --> OUT["14. Final JSON Response to Chat UI"]
```

---

## 14. PortIQ vs Traditional Chatbots vs LLM-Based RAG

| Dimension | Rule-Based FAQ Chatbot | PortIQ (Retrieval-Based Assistant) | Traditional LLM-Based RAG |
| :--- | :--- | :--- | :--- |
| **NLU** | Rigid exact/regex matching | Normalization, stopwords, synonyms, Levenshtein fuzzy matching, 27-intent router | Neural transformer embeddings + LLM |
| **Knowledge Source** | Static Q&A pairs | 67 structured build-time docs from `src/data/*` | External vector DB + documents |
| **Retrieval** | Pattern lookup | Hybrid BM25 + TF-IDF cosine + entity/intent boosts + structured routing | Dense vector ANN / hybrid search |
| **Response Construction** | Fixed canned text | Grounded synthesis from curated fields & excerpts | Autoregressive token generation |
| **Conversation Context** | Usually stateless | Session-scoped active project/tech & topic switching | Prompt window history |
| **General Knowledge** | None | None (portfolio-scoped by design) | Broad world knowledge |
| **External APIs / Hosting** | Static or small backend | **Zero external AI APIs** (100% browser WASM + Worker) | Paid LLM API + backend/vector DB |
| **Privacy & Cost** | Varies | Chat messages never leave the browser; \$0 AI API cost | Prompts sent to third-party APIs; per-token cost |
| **Limitations** | Brittle on phrasing/typos | Cannot synthesize arbitrary unseen prose or answer world-knowledge questions | Hallucination risk, latency, API cost |

---

## 15. Privacy & Security

- **PortIQ Chat Privacy:** All NLP, ranking, and response generation run locally inside the visitor's browser Web Worker. Network inspection in Chrome and Edge confirmed **0 external requests** during PortIQ initialization and multi-turn conversations.
- **XSS & Input Safety:** User input is capped at `500` characters, rendered strictly through React text nodes (no `dangerouslySetInnerHTML`), and public KB documents contain zero credentials, API keys, or private records.
- **Contact Form Isolation:** The contact form is a separate system that submits `POST /api/contact` to the Vercel serverless function (`api/contact.ts`), which validates inputs, checks a spam honeypot and per-instance IP rate limit, and forwards emails using server-only environment variables (`RESEND_API_KEY`).

---

## 16. Performance & Optimization

Latest verified measurements from `vite build`, Rust `eval_300`, and Playwright / Lighthouse against `vite preview`:

- **Initial Portfolio Overhead:** `0` WASM or Web Worker requests downloaded before opening PortIQ (`PortiqAssistant` is lazy-loaded at `15.05 kB` raw / `4.86 kB` gzip).
- **WASM Binary Size:** `296.19 kB` uncompressed (`wasm-opt = false` in `Cargo.toml` for Linux CI compatibility; `175.88 kB` raw / `78.08 kB` gzipped with `wasm-opt` enabled).
- **Cold Initialization + First Query:** `929 ms` (Chrome), `1282 ms` (Edge).
- **Rust Engine Latency (`eval_300`):** `avg = 2.092 ms`, `p95 = 5.397 ms`.
- **End-to-End Browser UI Round-Trip (Chrome):** `avg = 129.9 ms`, `p95 = 172.8 ms`.
- **Lighthouse (`http://localhost:4176`):** Accessibility `100`, Best Practices `100`, SEO `100`, FCP `0.8 s`, CLS `0.014`, Performance `73` (TBT `1,220 ms` / LCP `2.5 s` in local Windows headless preview).

---

## 17. Testing & Evaluation

- **Rust Unit & Regression Tests (`cargo test --lib`):** `7/7` passed, including `portiq2_final_regressions` (typos `"what posistens h"`, `"what possistents he wants?"`, `"Show your portfolio work"`, frontend category lookup, message brokers, AWS/Python/Web Design certificates).
- **116-Question Evaluation Suite (`tests/eval_100.rs`):** Intent `91.4%`, Entity `97.2%`, Top-1 `87.3%`, Top-3 `98.0%`, MRR `0.9257`, Unsupported Rejection `100.0%`, Response Correctness `100.0% (116/116)`.
- **310-Question PortIQ 2.0 Suite (`tests/eval_300.rs`):**
  - Intent Accuracy: `92.9%` (`288/310`)
  - Entity Recognition Accuracy: `95.7%` (`88/92`)
  - Answer Correctness: `99.4%` (`308/310`)
  - Source Reference Accuracy: `98.1%` (`208/212`)
  - Context Resolution Accuracy: `92.9%` (`13/14`)
  - Unsupported-Question Rejection: `100.0%` (`20/20`)
  - False Rejection Rate: `2.4%` (`7/290`)
  - *Note:* Two questions failed in that run (`'Tell me about QuizBatle'`—fixed afterward in `fuzzy.rs`—and `'wat jobs u want'`).
- **Frontend & Browser Verification:** `tsc --noEmit`, `eslint .`, Vitest (`10/10` tests), and Playwright across Chrome & Edge (`18/18` viewport/theme checks from `320px` to `1920px` + `667x375` landscape, `0` console errors).

---

## 18. Project Structure

```text
├── api/contact.ts                     # Vercel serverless email endpoint (Resend REST API)
├── docs/
│   ├── MISSING_INFORMATION_REPORT.md  # Unprovided recruiter questions
│   ├── PORTIQ_ARCHITECTURE.md         # Deep-dive PortIQ architecture & math
│   └── screenshots/                   # Verified desktop & mobile screenshots
├── public/
│   ├── certificates/                  # Public certificate PDFs
│   └── Kirusigan_Thevarasa_CV.pdf
├── rust/portiq-engine/
│   ├── src/
│   │   ├── bm25.rs                    # Okapi BM25 scorer (k1=1.5, b=0.75)
│   │   ├── confidence.rs              # Confidence gating & labeling
│   │   ├── context.rs                 # Bounded 8-turn conversation state
│   │   ├── entities.rs                # Dictionary-based entity recognition
│   │   ├── fuzzy.rs                   # Levenshtein distance + repeat-squeeze matching
│   │   ├── intent.rs                  # 27-intent query router & classifier
│   │   ├── knowledge.rs               # Inverted index & IDF tables
│   │   ├── lib.rs                     # EngineCore + wasm-bindgen PortiqEngine + unit tests
│   │   ├── normalizer.rs              # Lowercasing, punctuation & possessive cleaning
│   │   ├── ranking.rs                 # Hybrid BM25 + TF-IDF + entity/intent fusion
│   │   ├── response.rs                # Grounded answer, reference & follow-up builder
│   │   ├── similarity.rs              # Sparse cosine similarity
│   │   ├── stopwords.rs               # Intent-preserving stopword filter
│   │   ├── synonyms.rs                # Domain aliases, typos & compound expansion
│   │   ├── tfidf.rs                   # Sublinear TF-IDF vector builder
│   │   ├── tokenizer.rs               # Whitespace tokenization & filtering
│   │   └── types.rs                   # Shared Rust/JSON serde structs & Intent enum
│   └── tests/                         # eval_100.rs & eval_300.rs evaluation suites
├── scripts/generate-knowledge-base.mjs
├── src/
│   ├── components/portiq/             # PortiqAssistant.tsx & PortiqLogo.tsx
│   ├── data/                          # Single-source-of-truth TypeScript data
│   ├── generated/portiq-knowledge.json
│   ├── services/                      # contactService.ts & portiqService.ts
│   ├── wasm/portiq-engine/            # Compiled wasm-pack output
│   └── workers/portiq.worker.ts
└── .github/workflows/ci.yml
```

---

## 19. Technology Stack

| Layer | Technologies | Responsibility |
| :--- | :--- | :--- |
| **Frontend UI** | React 18, TypeScript, Tailwind CSS, Vite | Responsive portfolio sections, theme system, lazy-loaded PortIQ UI |
| **NLP & Retrieval** | Rust, Serde, `serde_json` | Deterministic NLP pipeline, query router, BM25, TF-IDF, context & response builder |
| **Browser Runtime** | WebAssembly, `wasm-bindgen`, `wasm-pack`, Web Workers | Off-main-thread WASM execution with typed `postMessage` RPC |
| **Contact Backend** | Vercel Serverless Functions, Resend REST API | Server-side validation, honeypot, rate limiting, `Reply-To` email delivery |
| **Testing & CI** | Cargo test, Vitest, ESLint, TypeScript, Playwright, GitHub Actions | Automated unit, evaluation, lint, typecheck, and build verification |

---

## 20. Local Development Setup

### Prerequisites
- **Node.js** `20+` and **npm**
- **Rust & Cargo** (`rustup`) with `wasm32-unknown-unknown` target (`rustup target add wasm32-unknown-unknown`)
- **wasm-pack** (`cargo install wasm-pack`)

### Commands
```bash
npm ci
npm run generate:kb   # Generate src/generated/portiq-knowledge.json from src/data/*
npm run test:rust     # Run Rust unit tests + 116-question + 310-question suites
npm run build:wasm    # Compile rust/portiq-engine to src/wasm/portiq-engine
npm run dev           # Start local Vite dev server
npm run typecheck     # Run tsc --noEmit
npm run lint          # Run ESLint
npm run test:run      # Run Vitest suite
npm run build         # Regenerate KB + build production bundle
```

For contact form email testing on Vercel, configure the environment variables listed in `.env.example` (`RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL`).

---

## 21. Deployment & CI/CD

- Feature branches open pull requests against `main`.
- GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci`, `npm run generate:kb`, `cargo test`, `wasm-pack build`, `typecheck`, `lint`, `test:run`, and `vite build` on Ubuntu.
- Vercel builds preview deployments per PR and serves `/api/contact` as a serverless function alongside static assets (`vercel.json` excludes `/api/` from the SPA rewrite).

---

## 22. Screenshots

| Desktop Launcher (Light) | Desktop Welcome (Light) |
| :---: | :---: |
| ![PortIQ Launcher](docs/screenshots/01-launcher-desktop-light.png) | ![PortIQ Welcome Light](docs/screenshots/02-welcome-desktop-light.png) |

| Desktop Welcome (Dark) | Desktop Conversation (Light) |
| :---: | :---: |
| ![PortIQ Welcome Dark](docs/screenshots/03-welcome-desktop-dark.png) | ![PortIQ Conversation](docs/screenshots/04-conversation-desktop-light.png) |

| Technical Details (Dark) | Mobile Chat (390px) |
| :---: | :---: |
| ![Technical Details Dark](docs/screenshots/05-technical-response-desktop-dark.png) | ![Mobile Chat 390px](docs/screenshots/07-mobile-conversation-390.png) |

---

## 23. Known Limitations

- PortIQ is strictly scoped to its 67-document curated portfolio knowledge base and has no open-ended world knowledge or generative LLM reasoning.
- Highly ambiguous or fragmented queries outside supported domain patterns trigger clarification prompts rather than guessing.
- Dictionary-based entity recognition and Levenshtein typo correction cannot catch every unseen shorthand (e.g., `"wat jobs u want"`).
- Contact form email delivery requires `RESEND_API_KEY` and a verified sender/domain in Vercel; in-memory rate limiting in `api/contact.ts` is per serverless instance.
- Browser responsiveness was verified via Chrome and Edge emulation on Windows; Firefox, WebKit, and physical iOS/Android hardware testing remain unverified here.

---

## 24. Future Improvements

- Expanded multilingual and informal-shorthand normalization.
- Persistent edge rate limiting (e.g., Upstash Redis) for `/api/contact`.
- Re-enabling `wasm-opt` once CI binaryen tooling aligns, reducing `.wasm` payload from `296 kB` back toward `~180 kB` raw.
- Physical iOS Safari / Android Chrome and Firefox/WebKit cross-browser verification.
