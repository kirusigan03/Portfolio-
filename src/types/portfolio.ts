export type ThemeMode = "light" | "dark" | "system";

export type ProjectCategory =
  | "Web Applications"
  | "Mobile Applications"
  | "Enterprise Applications"
  | "AI"
  | "Networking"
  | "DevOps";

export interface ProjectScreenshot {
  src: string;
  alt: string;
  caption: string;
  isMobile?: boolean;
}

export interface ArchitectureLayer {
  layer: string;
  components: string[];
  description: string;
}

export interface TechnicalChallenge {
  challenge: string;
  solution: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  categories: ProjectCategory[];
  primaryCategory: ProjectCategory;
  shortDescription: string;
  overview: string;
  problemStatement: string;
  proposedSolution: string;
  teamType: "Individual Project" | "Group Project";
  teamScopeNote?: string;
  features: string[];
  techStack: string[];
  architecture: {
    summary: string;
    communicationPatterns: string[];
    layers: ArchitectureLayer[];
  };
  individualContributions: string[];
  challenges: TechnicalChallenge[];
  securityImplementation: string[];
  testingAndValidation: string[];
  screenshots: ProjectScreenshot[];
  architecturePreviewNote?: string;
  githubUrl: string;
  liveDemoUrl?: string;
  releaseUrl?: string;
  featured?: boolean;
}

export type SkillProficiency = "project-proven" | "learning";

export interface SkillItem {
  id: string;
  name: string;
  iconKey: string;
  status: SkillProficiency;
  projectSlugs: string[];
  note?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  description: string;
  items: SkillItem[];
}

export interface AcademicModule {
  code: string;
  name: string;
}

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  period: string;
  location: string;
  highlights: string[];
  modulesByGroup?: {
    group: string;
    modules: AcademicModule[];
  }[];
  academicProjectSlugs: string[];
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  platform?: string;
  issueDate: string;
  credentialId?: string;
  verificationUrl?: string;
  previewImage?: string;
  pdfUrl?: string;
  skills: string[];
  iconKey: string;
}

export interface ActivityEntry {
  id: string;
  role: string;
  organization: string;
  description: string;
}

export interface ProfileData {
  fullName: string;
  title: string;
  university: string;
  degree: string;
  location: string;
  availabilityLabel: string;
  heroSummary: string;
  aboutParagraphs: string[];
  focusAreas: {
    title: string;
    description: string;
  }[];
  email: string;
  phone: string;
  githubUrl: string;
  githubHandle: string;
  linkedinUrl: string;
  portfolioUrl: string;
  cvPath: string;
  cvFileName: string;
  profileImage: string;
  activities: ActivityEntry[];
}

/**
 * Structured representation designed for future PortIQ ingestion
 * without adding any runtime AI/WASM dependencies in Portfolio 2.0.
 */
export interface KnowledgeRecord {
  id: string;
  kind: "profile" | "project" | "skill-category" | "education" | "certification";
  title: string;
  summary: string;
  tags: string[];
  url: string;
  metadata: Record<string, string | string[]>;
}
