import { PROFILE } from "./profile";
import { PROJECTS } from "./projects";
import { SKILL_CATEGORIES } from "./skills";
import { EDUCATION } from "./education";
import { CERTIFICATIONS } from "./certifications";
import type { KnowledgeRecord } from "../types/portfolio";

/**
 * Centralized, normalized portfolio knowledge base.
 * Designed so the future PortIQ (Rust/WASM) assistant can index
 * verified projects, skills, education, and certifications from one source of truth.
 */
export function buildPortfolioKnowledgeBase(): KnowledgeRecord[] {
  const records: KnowledgeRecord[] = [
    {
      id: "profile:kirusigan",
      kind: "profile",
      title: PROFILE.fullName,
      summary: `${PROFILE.title} · ${PROFILE.degree} at ${PROFILE.university}. ${PROFILE.heroSummary}`,
      tags: ["profile", "about", "contact", "internship", "university-of-moratuwa"],
      url: "/",
      metadata: {
        email: PROFILE.email,
        location: PROFILE.location,
        github: PROFILE.githubUrl,
        linkedin: PROFILE.linkedinUrl,
        availability: PROFILE.availabilityLabel,
      },
    },
  ];

  for (const project of PROJECTS) {
    records.push({
      id: `project:${project.slug}`,
      kind: "project",
      title: project.title,
      summary: `${project.shortDescription} Individual contributions: ${project.individualContributions.join(" ")}`,
      tags: [
        project.primaryCategory,
        ...project.categories,
        ...project.techStack,
        project.teamType,
      ],
      url: `/projects/${project.slug}`,
      metadata: {
        slug: project.slug,
        githubUrl: project.githubUrl,
        ...(project.liveDemoUrl ? { liveDemoUrl: project.liveDemoUrl } : {}),
        techStack: project.techStack,
        teamType: project.teamType,
      },
    });
  }

  for (const category of SKILL_CATEGORIES) {
    records.push({
      id: `skill-category:${category.id}`,
      kind: "skill-category",
      title: category.title,
      summary: `${category.description} Technologies: ${category.items.map((i) => i.name).join(", ")}.`,
      tags: category.items.map((i) => i.name),
      url: "/#skills",
      metadata: {
        projectProven: category.items
          .filter((i) => i.status === "project-proven")
          .map((i) => i.name),
        currentlyLearning: category.items
          .filter((i) => i.status === "learning")
          .map((i) => i.name),
      },
    });
  }

  for (const edu of EDUCATION) {
    records.push({
      id: `education:${edu.id}`,
      kind: "education",
      title: `${edu.degree} — ${edu.institution}`,
      summary: `${edu.period}. ${edu.highlights.join(" · ")}`,
      tags: [edu.institution, edu.degree, edu.period],
      url: "/#education",
      metadata: {
        period: edu.period,
        location: edu.location,
        highlights: edu.highlights,
      },
    });
  }

  for (const cert of CERTIFICATIONS) {
    records.push({
      id: `certification:${cert.id}`,
      kind: "certification",
      title: cert.title,
      summary: `${cert.issuer} (${cert.issueDate}). Skills: ${cert.skills.join(", ")}.`,
      tags: [cert.issuer, ...cert.skills],
      url: "/#certifications",
      metadata: {
        issuer: cert.issuer,
        issueDate: cert.issueDate,
        ...(cert.credentialId ? { credentialId: cert.credentialId } : {}),
        ...(cert.verificationUrl ? { verificationUrl: cert.verificationUrl } : {}),
      },
    });
  }

  return records;
}

export const PORTFOLIO_KNOWLEDGE_BASE: KnowledgeRecord[] = buildPortfolioKnowledgeBase();
