import { PROFILE } from "../data/profile";
import type { Project } from "../types/portfolio";

export function getPersonStructuredData(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: PROFILE.fullName,
    jobTitle: PROFILE.title,
    url: PROFILE.portfolioUrl,
    email: `mailto:${PROFILE.email}`,
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: PROFILE.university,
    },
    sameAs: [PROFILE.githubUrl, PROFILE.linkedinUrl],
  };
}

export function getProjectStructuredData(project: Project): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: project.title,
    description: project.shortDescription,
    codeRepository: project.githubUrl,
    programmingLanguage: project.techStack,
    author: {
      "@type": "Person",
      name: PROFILE.fullName,
      url: PROFILE.portfolioUrl,
    },
    ...(project.liveDemoUrl ? { url: project.liveDemoUrl } : {}),
  };
}
