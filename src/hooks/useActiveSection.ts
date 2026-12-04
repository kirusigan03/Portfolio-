import { useEffect, useState } from "react";

export function useActiveSection(sectionIds: readonly string[], enabled: boolean): string {
  const [activeId, setActiveId] = useState<string>(sectionIds[0] ?? "home");

  useEffect(() => {
    if (!enabled || sectionIds.length === 0) return;

    const handleScroll = () => {
      const offset = 130;
      let current = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= offset) {
          current = id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [sectionIds, enabled]);

  return activeId;
}
