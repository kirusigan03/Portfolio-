# PortIQ — Technical Architecture, Evaluation & Deployment

**Brand:** PortIQ — *Intelligent Portfolio Assistant (Beyond the Résumé.)*  
**Runtime:** 100% Client-Side (React + TypeScript + Web Worker + Rust/WebAssembly)

---

## 1. System Architecture

```text
User Question
  → PortiqAssistant.tsx (React UI, lazy-loaded)
  → portiqService.ts (TypeScript RPC + localStorage preferences)
  → portiq.worker.ts (Dedicated Web Worker)
  → PortiqEngine (Rust compiled via wasm-pack / wasm-bindgen)
      ├── normalizer.rs      (lowercase, punctuation, possessive 's stripping)
      ├── tokenizer.rs       (token extraction)
      ├── stopwords.rs       (filler filtering; preserves intent/negation words)
      ├── synonyms.rs        (compound phrase expansion + domain aliases)
      ├── fuzzy.rs           (Levenshtein distance with adaptive threshold)
      ├── entities.rs        (projects, technologies, categories recognition)
      ├── intent.rs          (23-intent multi-label classifier)
      ├── knowledge.rs       (one-time inverted index + IDF + TF-IDF vectors)
      ├── bm25.rs            (Okapi BM25, k1=1.5, b=0.75)
      ├── tfidf.rs           (sparse query TF-IDF weighting)
      ├── similarity.rs      (cosine similarity)
      ├── ranking.rs         (hybrid score fusion: 0.35 BM25 + 0.20 TF-IDF + 0.23 Entity + 0.22 Intent)
      ├── confidence.rs      (calibrated confidence & unsupported-query gating)
      ├── context.rs         (bounded 8-turn session context + explicit topic-switch override)
      └── response.rs        (deterministic template synthesis grounded in retrieved docs)
```

### Key Architectural Guarantees

- **Zero Main-Thread Blocking**: All WASM compilation, index construction, NLP normalization, ranking, and JSON serialization execute inside `src/workers/portiq.worker.ts`.
- **Zero Initial Load Overhead**: `PortiqAssistant` is code-split via `React.lazy`, and neither the `.wasm` binary nor `portiq-knowledge.json` is fetched until the visitor opens PortIQ.
- **Zero Duplicate Content**: `scripts/generate-knowledge-base.mjs` compiles `src/data/{profile,projects,skills,education,certifications}.ts` at build time (`predev` / `prebuild`) into `src/generated/portiq-knowledge.json`.

---

## 2. PortIQ Retrieval Architecture vs. Traditional LLM-Based RAG

| Dimension | PortIQ (Rust + WASM Retrieval) | Traditional LLM-Based RAG |
|---|---|---|
| **Infrastructure** | Static Vercel hosting; 100% client-side in Web Worker | Requires backend proxy, API keys, vector DB server, and LLM endpoint |
| **API Cost** | \$0 per query; no rate limits or token billing | Per-token API fees and rate limits |
| **Hallucination Risk** | Deterministic: responses are synthesized solely from retrieved verified documents | Probabilistic: LLM can extrapolate or invent unverified claims |
| **Query Latency** | `0.3–4 ms` WASM compute (`54.7 ms` avg UI round-trip) | `500 ms–3,000+ ms` network + token streaming latency |
| **Privacy** | User questions never leave the browser | User queries are transmitted to third-party LLM providers |
| **Offline Capability** | Works offline once cached | Fails without network and external API availability |
| **Trade-off / Flexibility** | Bounded to structured portfolio synthesis and supported intents | Handles arbitrary open-ended prose rephrasing and multi-hop reasoning |

---

## 3. Retrieval Evaluation (116 Held-Out Questions)

Evaluated via `cargo test --test eval_100` across 15 categories (profile, projects, skills, education, certifications, individual contributions, architecture, security, typos/aliases, paraphrased queries, conversation follow-ups, topic switching, multi-entity queries, ambiguous queries, and unsupported questions):

| Metric | Measured Result |
|---|---|
| **Intent Accuracy** | `90.5%` (`105 / 116`) |
| **Entity Recognition Accuracy** | `98.6%` (`70 / 71`) |
| **Top-1 Retrieval Accuracy** | `86.3%` (`88 / 102`) |
| **Top-3 Retrieval Accuracy** | `97.1%` (`99 / 102`) |
| **Mean Reciprocal Rank (MRR)** | `0.9112` |
| **Unsupported Rejection Accuracy** | `100.0%` (`10 / 10`) |
| **Response Correctness** | `100.0%` (`116 / 116`) |

---

## 4. Performance, Size & Lighthouse Measurements

- **WASM Binary Size** (`dist/assets/portiq_engine_bg-*.wasm`): `180,102` bytes (`175.88 kB`) uncompressed, `79,953` bytes (`78.08 kB`) gzipped.
- **Pre-open Network Overhead**: `0` `.wasm` or worker requests before clicking **Ask PortIQ**.
- **Cold Initialization**: `533 ms` (Chrome headless), `618 ms` (Edge headless).
- **25-Query UI Round-Trip Latency (Chrome)**: `min = 44.1 ms`, `avg = 54.7 ms`, `p95 = 82.6 ms` (with Rust/WASM compute at `0.3–4 ms`).
- **Memory Stability**: JS Heap moved from `2.13 MB` to `3.75 MB` across 25 sequential queries (including XSS payloads and 480-char inputs) with `0` external network requests.
- **Lighthouse (Before vs. After PortIQ on `vite preview`)**:
  - Before PortIQ: Performance `82`, Accessibility `100`, Best Practices `100`, SEO `100` (`FCP 0.8s`, `LCP 2.3s`, `CLS 0`).
  - After PortIQ: Performance `83`, Accessibility `100`, Best Practices `100`, SEO `100` (`FCP 0.8s`, `LCP 0.8s`, `CLS 0`).

---

## 5. Known Limitations

1. **Deterministic Synthesis Only**: PortIQ formats answers from retrieved knowledge documents and structured templates; it does not perform open-ended generative rephrasing.
2. **Domain-Bounded Synonyms**: Typo correction and synonym expansion cover the portfolio's curated engineering vocabulary (`CANONICAL_VOCAB` & `synonyms.rs`).
3. **Browser-Tab Session Context**: Conversation history (up to 8 turns) is scoped to the active browser tab's Web Worker instance and resets on page reload or manual reset.
4. **Physical Device Coverage**: Responsive layouts were verified across `320px–1920px` and mobile landscape in headless Chrome and Edge; physical iOS/Android Safari/Chrome hardware testing was not performed in this environment.

---

## 6. Build & Deployment

```bash
# 1. Generate knowledge base from src/data/*
npm run generate:kb

# 2. Run Rust unit + 116-question evaluation tests
cargo test --manifest-path rust/portiq-engine/Cargo.toml

# 3. Compile Rust to WebAssembly
npm run build:wasm

# 4. Typecheck, lint, test, and build production bundle
npm run typecheck && npm run lint && npm run test:run && npm run build
```

GitHub Actions (`.github/workflows/ci.yml`) runs this complete Rust + WASM + Node pipeline on Ubuntu Linux for every push and pull request.


---

## PortIQ 2.0 Upgrade Notes

- **Branding & UI/UX:** Updated subtitle to *"Kirusigan's AI Assistant"*, added an original geometric SVG logo (`src/components/portiq/PortiqLogo.tsx`), redesigned the pill launcher, welcome screen with 2-column starter cards, copyable responses, compact reference chips, dynamic follow-up chips, multiline Shift+Enter composer, and privacy footer (*"Beyond the Résumé · Private by design"*).
- **Supplemental Knowledge Model:** Added `src/data/professionalProfile.ts` (extending `src/data/profile.ts` without duplication) and generated 67 structured documents (`npm run generate:kb`), alongside `docs/MISSING_INFORMATION_REPORT.md` for unprovided recruiter details.
- **Intelligent Query Routing:** Added structured routing in `rust/portiq-engine/src/intent.rs` and `response.rs` for `AssistantIdentity`, `ProfessionalIntroduction`, `CareerInterests`, `RecruiterStrengths`, `ProjectCollection`, `UnprovidedInfo`, `CvDownload`, `ContactInformation`, `Education`, and `Certifications`, plus multi-project integration context (`TechMart ↔ SwiftDrop`).
- **310-Question Evaluation (`rust/portiq-engine/tests/eval_300.rs`):**
  - Intent Accuracy: `93.5%` (`290/310`)
  - Entity Recognition Accuracy: `95.7%` (`88/92`)
  - Answer Correctness: `100.0%` (`310/310`)
  - Source Reference Accuracy: `98.1%` (`208/212`)
  - Context Resolution Accuracy: `92.9%` (`13/14`)
  - Unsupported-Question Rejection: `100.0%` (`20/20`)
  - False Rejection Rate: `1.7%` (`5/290`)
  - Rust Engine Latency: `avg = 2.795 ms`, `p95 = 6.653 ms`


---

## PortIQ Final Polish & Contact Architecture Notes

- **Fixed Outer Chat Panel Dimensions (`src/components/portiq/PortiqAssistant.tsx`):** Replaced content-sized `max-h` with explicit `h-[calc(100dvh-1rem)] sm:h-[min(640px,calc(100dvh-2.5rem))]`, `flex-1 min-h-0 overflow-y-auto` on the message container, and `shrink-0` header/composer/footer so typing, processing indicators, long responses, and expanded technical details never resize the outer dialog.
- **Natural Fallbacks & NLU Generalization:** Added repeat-character squeezing in `fuzzy.rs`, third-person and incomplete career phrasing in `intent.rs`, category-based technology lookups (`Frontend`, `Backend`, `DevOps`, `Databases`) in `response.rs`, and natural clarification/unprovided/out-of-scope fallbacks.
- **Serverless Contact API (`api/contact.ts`):** Separate Vercel serverless function using Resend REST API with server-side validation, HTML escaping, honeypot spam protection, per-instance IP rate limiting, and `Reply-To` header—completely decoupled from PortIQ's local browser-only Web Worker.
