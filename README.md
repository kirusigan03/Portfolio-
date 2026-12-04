# Kirusigan Thevarasa — Portfolio 2.0

Modern, responsive Software Engineering and DevOps portfolio built with **React 18**, **TypeScript**, **Vite**, and **Tailwind CSS**, hosted on Vercel.

## Highlights

- **PortIQ — Intelligent Portfolio Assistant (*Beyond the Résumé.*)**: Client-side Rust & WebAssembly NLP and hybrid BM25 + TF-IDF retrieval engine running in a Web Worker over an automatically generated knowledge base. See [PortIQ Architecture & Benchmarks](docs/PORTIQ_ARCHITECTURE.md).
- **Structured Engineering Case Studies**: Dedicated detail pages (`/projects/:slug`) covering problem statements, architecture, individual vs. team contributions, security, testing, and live demos/repositories.
- **Technical Skills & Project Mapping**: Categorized skills with official brand icons, project cross-links, and clear distinction between project-proven technologies and active learning areas.
- **Education & Verified Certifications**: University of Moratuwa academic modules, credential verification links, and in-page certificate viewer modal.
- **Themes & Accessibility**: Light, Dark, and System theme switching, keyboard navigation, semantic landmarks, and reduced-motion support.
- **PortIQ-Ready Data Architecture**: Centralized typed data in `src/data/` and normalized records in `src/data/knowledgeBase.ts` ready for future assistant integration.

## Project Structure

```text
├── .github/workflows/ci.yml      # TypeScript, ESLint, Vitest, and build CI
├── public/
│   ├── certificates/             # Verified certificate PDFs
│   ├── Kirusigan_Thevarasa_CV.pdf
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── assets/                   # WebP profile, project, and certificate images
│   ├── components/               # Reusable UI, navigation, home sections, project cards
│   ├── data/                     # Centralized profile, projects, skills, education, certs, KB
│   ├── hooks/                    # Theme, active section, and SEO meta hooks
│   ├── layouts/                  # Main page layout with skip link, header, and footer
│   ├── pages/                    # HomePage, lazy ProjectDetailPage, NotFoundPage
│   ├── services/                 # Contact validation and mailto builder
│   ├── styles/                   # Fonts and Tailwind configuration
│   ├── test/                     # Vitest + Testing Library setup and specs
│   ├── types/                    # Portfolio TypeScript interfaces
│   └── utils/                    # JSON-LD structured data helpers
└── vercel.json                   # SPA routing rewrites and asset cache headers
```

## Scripts

```bash
npm install
npm run dev        # Start Vite dev server
npm run typecheck  # Run TypeScript compiler checks
npm run lint       # Run ESLint
npm run test:run   # Run Vitest unit & integration tests
npm run build      # Typecheck and build production bundle to dist/
npm run preview    # Preview production bundle locally
```
