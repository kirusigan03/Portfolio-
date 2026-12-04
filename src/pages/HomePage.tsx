import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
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

const BELOW_FOLD_IDS = ["skills", "education", "certifications", "contact"];

function DeferredBelowFold({ forceMount, children }: { forceMount: boolean; children: ReactNode }) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(
    () => forceMount || typeof IntersectionObserver === "undefined"
  );

  useEffect(() => {
    if (forceMount || mounted) return;

    const node = sentinelRef.current;
    const observer =
      node && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((e) => e.isIntersecting)) {
                setMounted(true);
                observer?.disconnect();
              }
            },
            { rootMargin: "450px 0px" }
          )
        : null;

    if (node && observer) observer.observe(node);

    const timer = window.setTimeout(() => setMounted(true), 2500);
    return () => {
      observer?.disconnect();
      window.clearTimeout(timer);
    };
  }, [forceMount, mounted]);

  if (!mounted) {
    return (
      <div ref={sentinelRef}>
        {BELOW_FOLD_IDS.map((id) => (
          <section key={id} id={id} className="min-h-[200px]" aria-hidden="true" />
        ))}
      </div>
    );
  }

  return <Suspense fallback={null}>{children}</Suspense>;
}

export function HomePage() {
  const location = useLocation();
  const structuredData = useMemo(() => getPersonStructuredData(), []);
  const hasBelowFoldHash = BELOW_FOLD_IDS.includes(location.hash.slice(1));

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
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
    return () => window.clearTimeout(timer);
  }, [location.hash]);

  return (
    <>
      <HeroSection />
      <AboutSection />
      <ProjectsSection />
      <DeferredBelowFold forceMount={hasBelowFoldHash}>
        <SkillsSection />
        <EducationSection />
        <CertificationsSection />
        <ContactSection />
      </DeferredBelowFold>
    </>
  );
}
