import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { AppRoutes } from "../App";
import { CERTIFICATIONS } from "../data/certifications";
import { PORTFOLIO_KNOWLEDGE_BASE } from "../data/knowledgeBase";
import { PROFILE } from "../data/profile";
import { PROJECTS } from "../data/projects";
import { SKILL_CATEGORIES } from "../data/skills";
import { buildMailtoHref, validateContactDraft } from "../services/contactService";

function renderAt(initialEntry = "/") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AppRoutes />
    </MemoryRouter>
  );
}

describe("Portfolio 2.0", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("renders hero details, navigation sections, and CV download link", () => {
    renderAt("/");

    expect(screen.getByRole("heading", { level: 1, name: PROFILE.fullName })).toBeInTheDocument();
    expect(screen.getAllByText(PROFILE.title).length).toBeGreaterThan(0);

    const primaryNav = screen.getByRole("navigation", { name: /primary navigation/i });
    for (const label of ["Home", "About", "Projects", "Skills", "Education", "Certifications", "Contact"]) {
      expect(within(primaryNav).getByRole("button", { name: label })).toBeInTheDocument();
    }

    const cvLinks = screen.getAllByRole("link", { name: /download cv/i });
    expect(cvLinks.length).toBeGreaterThan(0);
    for (const link of cvLinks) {
      expect(link).toHaveAttribute("href", PROFILE.cvPath);
      expect(link).toHaveAttribute("download", PROFILE.cvFileName);
    }
  });

  it("filters projects by category and shows all verified projects", async () => {
    const user = userEvent.setup();
    renderAt("/");

    const projectsSection = document.getElementById("projects")!;
    expect(within(projectsSection).getAllByRole("link", { name: /view details/i })).toHaveLength(
      PROJECTS.length
    );

    const filterGroup = within(projectsSection).getByRole("group", {
      name: /filter projects by category/i,
    });
    await user.click(within(filterGroup).getByRole("button", { name: /networking/i }));

    const filteredLinks = within(projectsSection).getAllByRole("link", { name: /view details/i });
    expect(filteredLinks).toHaveLength(1);
    expect(within(projectsSection).getByText(/QuizBattle 2\.0/i)).toBeInTheDocument();
  });

  it("renders project detail pages with individual contributions and handles unknown slugs", async () => {
    renderAt("/projects/swiftdrop");

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: /SwiftDrop \(Zentro\) – Enterprise Logistics Platform/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /My Individual Contributions/i })).toBeInTheDocument();
    expect(screen.getByText(/Dockerized Keycloak authentication flows/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /GitHub Repository/i })).toHaveAttribute(
      "href",
      "https://github.com/pirathee587/Zentro"
    );

    renderAt("/projects/does-not-exist");
    expect(await screen.findByRole("heading", { name: /Project Not Found/i })).toBeInTheDocument();
  });

  it("excludes Rust and WebAssembly from skills and supports proficiency filtering", async () => {
    const user = userEvent.setup();
    renderAt("/");

    const allSkillNames = SKILL_CATEGORIES.flatMap((c) => c.items.map((i) => i.name.toLowerCase()));
    expect(allSkillNames.some((n) => n.includes("rust") || n.includes("webassembly"))).toBe(false);

    const skillsSection = await screen.findByRole("heading", { name: /Verified engineering stack/i });
    const sectionRoot = skillsSection.closest("section")!;
    const skillsFilter = within(sectionRoot).getByRole("group", {
      name: /filter skills by experience level/i,
    });
    await user.click(within(skillsFilter).getByRole("button", { name: /currently learning/i }));

    expect(within(sectionRoot).getByText(/AWS \(EC2 \/ ECS \/ ECR\)/i)).toBeInTheDocument();
    expect(within(sectionRoot).queryByText(/Spring Boot/i)).not.toBeInTheDocument();
  });

  it("opens and closes certificate preview modal", async () => {
    const user = userEvent.setup();
    renderAt("/");

    const viewButtons = await screen.findAllByRole("button", { name: /view certificate/i });
    expect(viewButtons.length).toBeGreaterThan(0);

    await user.click(viewButtons[0]);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: /close certificate preview/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("validates contact draft and builds accurate mailto link", async () => {
    const errors = validateContactDraft({ name: "A", email: "bad", subject: "Hi", message: "short" });
    expect(errors.name).toBeDefined();
    expect(errors.email).toBeDefined();
    expect(errors.subject).toBeDefined();
    expect(errors.message).toBeDefined();

    const href = buildMailtoHref(PROFILE.email, {
      name: "Nimal Silva",
      email: "nimal@example.com",
      subject: "Internship Opportunity",
      message: "We would like to schedule a software engineering interview.",
    });
    expect(href).toContain(`mailto:${PROFILE.email}?subject=Internship%20Opportunity`);

    const user = userEvent.setup();
    renderAt("/");
    await user.click(await screen.findByRole("button", { name: /open in email app/i }));
    expect(screen.getByText(/please enter your name/i)).toBeInTheDocument();
  });

  it("switches light and dark themes and persists selection", async () => {
    const user = userEvent.setup();
    renderAt("/");

    const darkButtons = screen.getAllByRole("button", { name: /dark theme/i });
    await user.click(darkButtons[0]);

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(window.localStorage.getItem("kirusigan-portfolio-theme")).toBe("dark");

    const lightButtons = screen.getAllByRole("button", { name: /light theme/i });
    await user.click(lightButtons[0]);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(window.localStorage.getItem("kirusigan-portfolio-theme")).toBe("light");
  });

  it("exports structured PortIQ knowledge base records for all portfolio entities", () => {
    const projectRecords = PORTFOLIO_KNOWLEDGE_BASE.filter((r) => r.kind === "project");
    const certRecords = PORTFOLIO_KNOWLEDGE_BASE.filter((r) => r.kind === "certification");

    expect(projectRecords).toHaveLength(PROJECTS.length);
    expect(certRecords).toHaveLength(CERTIFICATIONS.length);
  });
});
