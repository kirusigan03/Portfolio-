import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const TMP_BUNDLE = path.join(ROOT, ".portiq-kb-tmp.mjs");
const OUT_DIR = path.join(ROOT, "src", "generated");
const OUT_FILE = path.join(OUT_DIR, "portiq-knowledge.json");

function uniqueStrings(items) {
  return [...new Set(items.filter(Boolean).map((s) => String(s).trim()).filter(Boolean))];
}

function makeEntryPlugin() {
  return {
    name: "portiq-asset-stub",
    setup(pluginBuild) {
      pluginBuild.onLoad({ filter: /\.(webp|png|jpe?g|svg|pdf)$/i }, (args) => {
        const rel = path.relative(ROOT, args.path).replace(/\\/g, "/");
        return { contents: `export default ${JSON.stringify("/" + rel)};`, loader: "js" };
      });
    },
  };
}

async function loadPortfolioData() {
  const entrySource = `
    export { PROFILE } from "./src/data/profile.ts";
    export { PROFESSIONAL_PROFILE_SUPPLEMENT } from "./src/data/professionalProfile.ts";
    export { PROJECTS } from "./src/data/projects.ts";
    export { SKILL_CATEGORIES } from "./src/data/skills.ts";
    export { EDUCATION } from "./src/data/education.ts";
    export { CERTIFICATIONS } from "./src/data/certifications.ts";
  `;

  await build({
    stdin: {
      contents: entrySource,
      resolveDir: ROOT,
      loader: "ts",
    },
    bundle: true,
    platform: "node",
    format: "esm",
    outfile: TMP_BUNDLE,
    plugins: [makeEntryPlugin()],
    logLevel: "silent",
  });

  try {
    const mod = await import(pathToFileURL(TMP_BUNDLE).href + `?t=${Date.now()}`);
    return mod;
  } finally {
    fs.rmSync(TMP_BUNDLE, { force: true });
  }
}

function buildDocuments({
  PROFILE,
  PROFESSIONAL_PROFILE_SUPPLEMENT,
  PROJECTS,
  SKILL_CATEGORIES,
  EDUCATION,
  CERTIFICATIONS,
}) {
  const docs = [];

  // 1. Profile & Professional Introduction
  docs.push({
    id: "profile:intro",
    title: `${PROFILE.fullName} — ${PROFILE.title}`,
    category: "profile",
    content: `${PROFILE.fullName} is a ${PROFILE.title} pursuing a ${PROFILE.degree} at the ${PROFILE.university} (Intake 2023–Present), based in ${PROFILE.location}. ${PROFILE.heroSummary} ${PROFILE.availabilityLabel}.`,
    keywords: [
      "kirusigan",
      "thevarasa",
      "profile",
      "introduction",
      "introduce",
      "yourself",
      "himself",
      "who is",
      "owner",
      "developer",
      "background",
      "university of moratuwa",
      "internship",
      "software engineering",
      "devops",
    ],
    related_entities: ["kirusigan", "university-of-moratuwa"],
    source_reference: "src/data/profile.ts#PROFILE",
    internal_url: "/#home",
    external_url: PROFILE.portfolioUrl,
  });

  // 2. About Me & Focus Areas
  const focusSummary = PROFILE.focusAreas.map((f) => `${f.title}: ${f.description}`).join(" ");
  const activitySummary = PROFILE.activities
    .map((a) => `${a.role} at ${a.organization}: ${a.description}`)
    .join(" ");
  docs.push({
    id: "profile:about",
    title: "About Kirusigan & Engineering Interests",
    category: "about",
    content: `${PROFILE.aboutParagraphs.join(" ")} Focus Areas: ${focusSummary} Activities: ${activitySummary}`,
    keywords: [
      "about",
      "background",
      "interests",
      "yourself",
      "full-stack",
      "enterprise",
      "microservices",
      "cloud",
      "devops",
      "networking",
      "distributed systems",
      "ai",
      "career objectives",
      "intecs",
      "hackathon",
    ],
    related_entities: ["kirusigan", "intecs", "devops", "microservices", "ai"],
    source_reference: "src/data/profile.ts#aboutParagraphs",
    internal_url: "/#about",
    external_url: null,
  });

  // 3. Career & Internship Objectives
  const roleSummary = PROFESSIONAL_PROFILE_SUPPLEMENT.career.roleAlignments
    .map((r) => `${r.roleTitle}: ${r.summary}`)
    .join(" ");
  docs.push({
    id: "profile:career",
    title: "Career Objectives & Desired Internship Roles",
    category: "career",
    content: `${PROFILE.availabilityLabel}. Desired roles: ${PROFESSIONAL_PROFILE_SUPPLEMENT.career.desiredRoles.join(", ")}. ${PROFESSIONAL_PROFILE_SUPPLEMENT.career.careerObjective} ${roleSummary}`,
    keywords: [
      "career",
      "internship",
      "intern",
      "position",
      "job",
      "role",
      "roles",
      "available",
      "hiring",
      "hire",
      "software engineer",
      "software engineering",
      "devops",
      "objectives",
      "goals",
      "preferred",
      "looking",
      "want",
    ],
    related_entities: ["internship", "software-engineering", "devops"],
    source_reference: "src/data/professionalProfile.ts#career",
    internal_url: "/#about",
    external_url: PROFILE.cvPath,
  });

  // 3b. Recruiter Strengths, Collaboration & Challenging Projects
  docs.push({
    id: "profile:strengths",
    title: "Technical Strengths, Collaboration & Key Challenges",
    category: "strengths",
    content: `Key technical strengths: ${PROFESSIONAL_PROFILE_SUPPLEMENT.career.strengths.join(" ")} Team collaboration: ${PROFESSIONAL_PROFILE_SUPPLEMENT.career.teamCollaborationSummary} Most technically challenging projects: ${PROFESSIONAL_PROFILE_SUPPLEMENT.career.mostChallengingProjectsSummary}`,
    keywords: [
      "strengths",
      "strong",
      "hire",
      "why hire",
      "team",
      "collaboration",
      "challenging",
      "hardest",
      "complex",
      "rest api",
      "microservices",
      "backend",
      "frontend",
      "cloud",
      "devops",
    ],
    related_entities: ["kirusigan", "swiftdrop", "quizbattle-2", "devops", "software-engineering"],
    source_reference: "src/data/professionalProfile.ts#career.strengths",
    internal_url: "/#about",
    external_url: PROFILE.cvPath,
  });

  // 4. Contact & CV
  docs.push({
    id: "contact:details",
    title: "Contact Information & CV Download",
    category: "contact",
    content: `You can contact ${PROFILE.fullName} via email at ${PROFILE.email}, phone at ${PROFILE.phone}, GitHub (${PROFILE.githubUrl}), or LinkedIn (${PROFILE.linkedinUrl}). Latest CV is available for download at ${PROFILE.cvPath} (${PROFILE.cvFileName}).`,
    keywords: ["contact", "email", "phone", "github", "linkedin", "cv", "resume", "download", "reach"],
    related_entities: ["contact", "cv", "github", "linkedin", "email"],
    source_reference: "src/data/profile.ts#contact",
    internal_url: "/#contact",
    external_url: PROFILE.cvPath,
  });

  // 5. Education
  for (const edu of EDUCATION) {
    const moduleText = edu.modulesByGroup
      ? edu.modulesByGroup
          .map((g) => `${g.group}: ${g.modules.map((m) => `${m.code} ${m.name}`).join(", ")}`)
          .join(". ")
      : "";
    docs.push({
      id: `education:${edu.id}`,
      title: `${edu.degree} — ${edu.institution}`,
      category: "education",
      content: `${edu.degree} at ${edu.institution} (${edu.location}), ${edu.period}. ${edu.highlights.join(". ")}${moduleText ? `. Relevant Academic Modules: ${moduleText}` : ""}`,
      keywords: uniqueStrings([
        "education",
        "degree",
        "university",
        "gpa",
        "modules",
        "coursework",
        edu.institution,
        edu.degree,
        ...(edu.modulesByGroup?.flatMap((g) => g.modules.map((m) => m.name)) ?? []),
      ]),
      related_entities: uniqueStrings([edu.id, edu.institution, ...edu.academicProjectSlugs]),
      source_reference: `src/data/education.ts#${edu.id}`,
      internal_url: "/#education",
      external_url: null,
    });
  }

  // 6. Technical Skills (distinguishing project-proven vs currently learning)
  for (const cat of SKILL_CATEGORIES) {
    const proven = cat.items.filter((i) => i.status === "project-proven");
    const learning = cat.items.filter((i) => i.status === "learning");
    const provenText = proven
      .map((i) =>
        i.projectSlugs.length > 0
          ? `${i.name} (used in: ${i.projectSlugs.join(", ")})`
          : `${i.name}${i.note ? ` (${i.note})` : ""}`
      )
      .join("; ");
    const learningText =
      learning.length > 0
        ? ` Currently learning / deepening: ${learning
            .map((i) => `${i.name}${i.note ? ` (${i.note})` : ""}`)
            .join("; ")}.`
        : "";

    docs.push({
      id: `skills:${cat.id}`,
      title: `Technical Skills — ${cat.title}`,
      category: "skills",
      content: `${cat.title}: ${cat.description} Used in completed projects: ${provenText}.${learningText}`,
      keywords: uniqueStrings([
        "skills",
        "technologies",
        "tech stack",
        cat.title,
        ...cat.items.map((i) => i.name),
      ]),
      related_entities: uniqueStrings([
        cat.id,
        ...cat.items.map((i) => i.id),
        ...cat.items.flatMap((i) => i.projectSlugs),
      ]),
      source_reference: `src/data/skills.ts#${cat.id}`,
      internal_url: "/#skills",
      external_url: null,
    });
  }

  // 7. Projects (granular documents per project)
  for (const project of PROJECTS) {
    const baseKeywords = uniqueStrings([
      project.slug,
      project.title,
      project.primaryCategory,
      ...project.categories,
      ...project.techStack,
      project.teamType,
    ]);
    const related = uniqueStrings([project.slug, ...project.techStack.map((t) => t.toLowerCase())]);

    docs.push({
      id: `project:${project.slug}:overview`,
      title: `${project.title} — Overview & Features`,
      category: "project-overview",
      content: `${project.title} (${project.teamType}, ${project.categories.join(", ")}): ${project.overview} Problem: ${project.problemStatement} Solution: ${project.proposedSolution} Main features: ${project.features.join("; ")}. Tech stack: ${project.techStack.join(", ")}.`,
      keywords: uniqueStrings([...baseKeywords, "overview", "features", "problem", "solution", "demo", "github"]),
      related_entities: related,
      source_reference: `src/data/projects.ts#${project.slug}`,
      internal_url: `/projects/${project.slug}`,
      external_url: project.liveDemoUrl || project.githubUrl,
    });

    docs.push({
      id: `project:${project.slug}:contributions`,
      title: `${project.title} — My Individual Contributions`,
      category: "project-contributions",
      content: `${project.title} (${project.teamType})${project.teamScopeNote ? ` — ${project.teamScopeNote}` : ""}. Individual contributions by ${PROFILE.fullName}: ${project.individualContributions.join(" ")}`,
      keywords: uniqueStrings([...baseKeywords, "contribution", "contributions", "individual", "role", "built", "implemented"]),
      related_entities: related,
      source_reference: `src/data/projects.ts#${project.slug}.individualContributions`,
      internal_url: `/projects/${project.slug}`,
      external_url: project.githubUrl,
    });

    const archLayers = project.architecture.layers
      .map((l) => `${l.layer} (${l.components.join(", ")}): ${l.description}`)
      .join(" ");
    docs.push({
      id: `project:${project.slug}:architecture`,
      title: `${project.title} — System Architecture & Tech Stack`,
      category: "project-architecture",
      content: `${project.title} architecture: ${project.architecture.summary} Communication patterns: ${project.architecture.communicationPatterns.join("; ")}. Layers: ${archLayers} Complete tech stack: ${project.techStack.join(", ")}.`,
      keywords: uniqueStrings([...baseKeywords, "architecture", "system design", "tech stack", "technologies", "stack", "microservices", "protocol"]),
      related_entities: related,
      source_reference: `src/data/projects.ts#${project.slug}.architecture`,
      internal_url: `/projects/${project.slug}`,
      external_url: project.githubUrl,
    });

    docs.push({
      id: `project:${project.slug}:security-testing`,
      title: `${project.title} — Security, Challenges & Testing`,
      category: "project-security",
      content: `${project.title} security implementation: ${project.securityImplementation.join("; ")}. Technical challenges & solutions: ${project.challenges.map((c) => `Challenge: ${c.challenge} Solution: ${c.solution}`).join(" ")}. Testing & validation: ${project.testingAndValidation.join("; ")}.`,
      keywords: uniqueStrings([...baseKeywords, "security", "auth", "authentication", "challenges", "testing", "validation", "tests"]),
      related_entities: related,
      source_reference: `src/data/projects.ts#${project.slug}.securityImplementation`,
      internal_url: `/projects/${project.slug}`,
      external_url: project.githubUrl,
    });
  }

  // 8. Certifications
  for (const cert of CERTIFICATIONS) {
    docs.push({
      id: `cert:${cert.id}`,
      title: `${cert.title} — ${cert.issuer}`,
      category: "certification",
      content: `Certification: ${cert.title} issued by ${cert.issuer}${cert.platform ? ` via ${cert.platform}` : ""} (${cert.issueDate})${cert.credentialId ? `, Credential ID: ${cert.credentialId}` : ""}. Skills covered: ${cert.skills.join(", ")}.`,
      keywords: uniqueStrings(["certification", "certificate", "credential", cert.title, cert.issuer, cert.platform || "", ...cert.skills]),
      related_entities: uniqueStrings([cert.id, cert.issuer, ...cert.skills]),
      source_reference: `src/data/certifications.ts#${cert.id}`,
      internal_url: "/#certifications",
      external_url: cert.verificationUrl || cert.pdfUrl || cert.previewImage || null,
    });
  }

  // 9. PortIQ Identity & Technical Architecture
  docs.push({
    id: "portiq:identity",
    title: `${PROFESSIONAL_PROFILE_SUPPLEMENT.assistant.name} — ${PROFESSIONAL_PROFILE_SUPPLEMENT.assistant.subtitle}`,
    category: "portiq-identity",
    content: `I'm ${PROFESSIONAL_PROFILE_SUPPLEMENT.assistant.name}, ${PROFESSIONAL_PROFILE_SUPPLEMENT.assistant.subtitle} ("${PROFESSIONAL_PROFILE_SUPPLEMENT.assistant.tagline}"). Created by ${PROFESSIONAL_PROFILE_SUPPLEMENT.assistant.creator}, I am ${PROFESSIONAL_PROFILE_SUPPLEMENT.assistant.nature} I can help you explore his professional background, projects, technical skills, education, certifications, and career interests.`,
    keywords: [
      "portiq",
      "name",
      "who are you",
      "what are you",
      "ai",
      "assistant",
      "creator",
      "created",
      "built you",
    ],
    related_entities: ["portiq", "kirusigan"],
    source_reference: "src/data/professionalProfile.ts#assistant",
    internal_url: "/projects/portiq",
    external_url: PROFILE.portfolioUrl,
  });

  docs.push({
    id: "portiq:about",
    title: "PortIQ — Technical Architecture & Privacy",
    category: "portiq",
    content: `${PROFESSIONAL_PROFILE_SUPPLEMENT.assistant.architectureSummary} ${PROFESSIONAL_PROFILE_SUPPLEMENT.assistant.privacyGuarantee}`,
    keywords: [
      "portiq",
      "architecture",
      "rust",
      "webassembly",
      "wasm",
      "web worker",
      "bm25",
      "tfidf",
      "nlp",
      "privacy",
      "how does portiq work",
      "how do you work",
      "technology",
    ],
    related_entities: ["portiq", "rust", "webassembly"],
    source_reference: "rust/portiq-engine",
    internal_url: "/projects/portiq",
    external_url: PROFILE.portfolioUrl,
  });

  return {
    version: "2.0.0",
    generatedAt: new Date().toISOString(),
    documentCount: docs.length,
    documents: docs,
  };
}

const data = await loadPortfolioData();
const kb = buildDocuments(data);
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(OUT_FILE, JSON.stringify(kb, null, 2) + "\n", "utf8");
console.log(`Generated ${kb.documentCount} PortIQ knowledge documents -> ${path.relative(ROOT, OUT_FILE)}`);
