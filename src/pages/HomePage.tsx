import { lazy, Suspense, useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { AboutSection } from "../components/home/AboutSection";
import { HeroSection } from "../components/home/HeroSection";
import { ProjectsSection } from "../components/home/ProjectsSection";
import { PROFILE } from "../data/profile";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { getPersonStructuredData } from "../utils/seo";

const SkillsSection = lazy(() =>
  import("../components/home/SkillsSection").then((m) => ({ default: m.SkillsSection }))
);
const EducationSection = lazy(() =>
  import("../components/home/EducationSection").then((m) => ({ default: m.EducationSection }))
);
const CertificationsSection = lazy(() =>
  import("../components/home/CertificationsSection").then((m) => ({
    default: m.CertificationsSection,
  }))
);
const ContactSection = lazy(() =>
  import("../components/home/ContactSection").then((m) => ({ default: m.ContactSection }))
);

export function HomePage() {
  const location = useLocation();
  const structuredData = useMemo(() => getPersonStructuredData(), []);

  useDocumentMeta({
    title: `${PROFILE.fullName} | Software Engineering & DevOps Portfolio`,
    description: `${PROFILE.fullName} — ${PROFILE.title}. ${PROFILE.degree} at ${PROFILE.university}. Explore microservices, full-stack, mobile, networking, AI, and DevOps projects.`,
    canonicalPath: "/",
    ogType: "website",
    structuredData,
  });

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [location.hash]);

  return (
    <>
      <HeroSection />
      <AboutSection />
      <ProjectsSection />
      <Suspense fallback={null}>
        <SkillsSection />
        <EducationSection />
        <CertificationsSection />
        <ContactSection />
      </Suspense>
    </>
  );
}
