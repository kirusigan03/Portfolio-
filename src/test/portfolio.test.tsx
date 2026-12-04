import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../App";
import { CERTIFICATIONS } from "../data/certifications";
import { PORTFOLIO_KNOWLEDGE_BASE } from "../data/knowledgeBase";
import { PROFILE } from "../data/profile";
import { PROJECTS } from "../data/projects";
import { SKILL_CATEGORIES } from "../data/skills";
import generatedKb from "../generated/portiq-knowledge.json";
import { buildMailtoHref, validateContactDraft } from "../services/contactService";
import { portiqService } from "../services/portiqService";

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

  it("includes Rust (WebAssembly) in skills and supports proficiency filtering", async () => {
    const user = userEvent.setup();
    renderAt("/");

    const allSkillNames = SKILL_CATEGORIES.flatMap((c) => c.items.map((i) => i.name.toLowerCase()));
    expect(allSkillNames.some((n) => n.includes("rust"))).toBe(true);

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
    await user.click(await screen.findByRole("button", { name: /^send message$/i }));
    expect(screen.getByText(/please enter your name/i)).toBeInTheDocument();

    expect(PROJECTS[PROJECTS.length - 1]?.slug).toBe("portiq");
    const webDesignCert = CERTIFICATIONS.find((c) => c.id === "uom-web-design");
    expect(webDesignCert?.verificationUrl).toBeUndefined();
    expect(webDesignCert?.pdfUrl).toBe("/certificates/uom-web-design.pdf");
  });

  it("handles contact API success and failure without clearing form on error", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: "Service unavailable" }), {
          status: 503,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true, message: "Your message has been sent successfully." }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );

    const user = userEvent.setup();
    renderAt("/");

    const nameInput = await screen.findByLabelText(/your name/i);
    const emailInput = screen.getByLabelText(/your email/i);
    const subjectInput = screen.getByLabelText(/^subject$/i);
    const msgInput = screen.getByLabelText(/^message$/i);

    await user.type(nameInput, "Nimal Silva");
    await user.type(emailInput, "nimal@example.com");
    await user.type(subjectInput, "Internship Interview");
    await user.type(msgInput, "We would like to discuss a Software Engineering internship.");

    const submitBtn = screen.getByRole("button", { name: /^send message$/i });
    await user.click(submitBtn);

    expect(await screen.findByRole("alert")).toHaveTextContent(/service unavailable/i);
    expect(nameInput).toHaveValue("Nimal Silva");

    await user.click(submitBtn);
    expect(await screen.findByRole("status")).toHaveTextContent(/sent successfully/i);
    expect(nameInput).toHaveValue("");

    fetchSpy.mockRestore();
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

  it("exports structured PortIQ knowledge base records and generated JSON", () => {
    const projectRecords = PORTFOLIO_KNOWLEDGE_BASE.filter((r) => r.kind === "project");
    const certRecords = PORTFOLIO_KNOWLEDGE_BASE.filter((r) => r.kind === "certification");

    expect(projectRecords).toHaveLength(PROJECTS.length);
    expect(certRecords).toHaveLength(CERTIFICATIONS.length);
    expect(generatedKb.documentCount).toBeGreaterThanOrEqual(50);
    expect(generatedKb.documents.some((d) => d.id === "project:swiftdrop:contributions")).toBe(true);
  });

  it("opens PortIQ assistant, submits a question, and renders grounded references", async () => {
    const initSpy = vi.spyOn(portiqService, "init").mockResolvedValue(61);
    const askSpy = vi.spyOn(portiqService, "ask").mockResolvedValue({
      answer: "Configured Dockerized Keycloak authentication and merchant webhooks in SwiftDrop.",
      details: "Built Identity & Partner services and HMAC-SHA256 webhook verification.",
      primary_intent: "individual_contribution",
      secondary_intents: ["project_overview"],
      confidence: 0.92,
      confidence_label: "high",
      matched_projects: ["swiftdrop"],
      matched_technologies: ["Keycloak"],
      references: [
        { label: "SwiftDrop Case Study", url: "/projects/swiftdrop", is_external: false },
        { label: "GitHub Repository", url: "https://github.com/pirathee587/Zentro", is_external: true },
      ],
      follow_up_suggestions: ["What technologies were used in SwiftDrop (Zentro)?"],
      used_context: false,
      active_project: "swiftdrop",
      active_technology: "Keycloak",
      processing_ms: 1.4,
    });

    const user = userEvent.setup();
    renderAt("/");

    const trigger = await screen.findByRole("button", {
      name: /open portiq — kirusigan's ai assistant/i,
    });
    await user.click(trigger);

    const dialog = await screen.findByRole("dialog", {
      name: /portiq — kirusigan's ai assistant/i,
    });
    expect(within(dialog).getByText(/^kirusigan's ai assistant$/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/beyond the résumé\./i)).toBeInTheDocument();
    const input = within(dialog).getByLabelText(/ask me anything about kirusigan/i);
    await user.type(input, "What was your contribution to SwiftDrop?");
    await user.click(within(dialog).getByRole("button", { name: /send question to portiq/i }));

    expect(
      await within(dialog).findByText(/Configured Dockerized Keycloak authentication/i)
    ).toBeInTheDocument();
    expect(within(dialog).getByRole("link", { name: /GitHub Repository/i })).toHaveAttribute(
      "href",
      "https://github.com/pirathee587/Zentro"
    );

    initSpy.mockRestore();
    askSpy.mockRestore();
  });

  it("handles WASM initialization failures and escapes HTML/XSS safely in PortIQ", async () => {
    const initSpy = vi
      .spyOn(portiqService, "init")
      .mockRejectedValueOnce(new Error("WebAssembly compile failed"));

    const user = userEvent.setup();
    renderAt("/");

    const trigger = await screen.findByRole("button", {
      name: /open portiq — kirusigan's ai assistant/i,
    });
    await user.click(trigger);

    const dialog = await screen.findByRole("dialog", {
      name: /portiq — kirusigan's ai assistant/i,
    });
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      /WebAssembly compile failed/i
    );

    // Close, re-open with working init, and verify XSS payload is rendered as safe text
    await user.click(within(dialog).getByRole("button", { name: /close portiq assistant/i }));
    initSpy.mockResolvedValue(65);
    const askSpy = vi.spyOn(portiqService, "ask").mockResolvedValue({
      answer: "I could not find a verified match in Kirusigan's portfolio knowledge base.",
      details: null,
      primary_intent: "unknown",
      secondary_intents: [],
      confidence: 0.18,
      confidence_label: "low",
      matched_projects: [],
      matched_technologies: [],
      references: [],
      follow_up_suggestions: [],
      used_context: false,
      active_project: null,
      active_technology: null,
      processing_ms: 0.5,
    });

    await user.click(
      await screen.findByRole("button", { name: /open portiq — kirusigan's ai assistant/i })
    );
    const reopened = await screen.findByRole("dialog", {
      name: /portiq — kirusigan's ai assistant/i,
    });
    const xssPayload = "<script>window.__xss=true</script><img src=x onerror=alert(1)>";
    await user.type(within(reopened).getByLabelText(/ask me anything about kirusigan/i), xssPayload);
    await user.click(within(reopened).getByRole("button", { name: /send question to portiq/i }));

    expect(await within(reopened).findByText(xssPayload)).toBeInTheDocument();
    expect(reopened.querySelector("script")).toBeNull();
    expect(reopened.querySelector("img")).toBeNull();

    initSpy.mockRestore();
    askSpy.mockRestore();
  });
});
