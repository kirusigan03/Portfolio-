const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;

const ipHits = new Map<string, number[]>();

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isRateLimited(ip: string, now: number): boolean {
  const recent = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

interface ReqLike {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface ResLike {
  status: (code: number) => ResLike;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default async function handler(req: ReqLike, res: ResLike) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const forwarded = req.headers["x-forwarded-for"];
  const clientIp = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(clientIp, Date.now())) {
    res.setHeader("Retry-After", "600");
    return res.status(429).json({
      error: "Too many messages sent recently. Please wait a few minutes or email tkirusigan@gmail.com directly.",
    });
  }

  let body: Record<string, unknown> = {};
  if (typeof req.body === "string") {
    try {
      body = JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      return res.status(400).json({ error: "Invalid JSON request body." });
    }
  } else if (req.body && typeof req.body === "object") {
    body = req.body as Record<string, unknown>;
  }

  // Honeypot check: silently accept bot submissions without sending email
  const honeypot = typeof body.website === "string" ? body.website.trim() : "";
  if (honeypot.length > 0) {
    return res.status(200).json({ ok: true, message: "Message received." });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (name.length < 2 || name.length > 100) {
    return res.status(400).json({ error: "Please enter a valid name (2–100 characters)." });
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 160) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (subject.length < 3 || subject.length > 150) {
    return res.status(400).json({ error: "Please provide a subject (3–150 characters)." });
  }
  if (message.length < 10 || message.length > 4000) {
    return res.status(400).json({ error: "Please enter a message (10–4000 characters)." });
  }

  const urlCount = (message.match(/https?:\/\//gi) || []).length;
  if (urlCount > 4) {
    return res.status(400).json({ error: "Message contains too many links." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "Email delivery service is not configured yet. Please email tkirusigan@gmail.com directly.",
    });
  }

  const toEmail = process.env.CONTACT_TO_EMAIL || "tkirusigan@gmail.com";
  const fromEmail = process.env.CONTACT_FROM_EMAIL || "Portfolio Contact <onboarding@resend.dev>";

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `[Portfolio] ${subject}`,
        text: `New portfolio contact message\n\nFrom: ${name} <${email}>\nSubject: ${subject}\n\n${message}`,
        html: `
          <div style="font-family: Inter, Arial, sans-serif; line-height: 1.6; color: #0f172a;">
            <h2 style="margin: 0 0 12px;">New Portfolio Contact Message</h2>
            <p style="margin: 4px 0;"><strong>Name:</strong> ${escapeHtml(name)}</p>
            <p style="margin: 4px 0;"><strong>Email:</strong> ${escapeHtml(email)}</p>
            <p style="margin: 4px 0;"><strong>Subject:</strong> ${escapeHtml(subject)}</p>
            <hr style="margin: 16px 0; border: 0; border-top: 1px solid #e2e8f0;" />
            <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
          </div>
        `,
      }),
    });

    if (!response.ok) {
      return res.status(502).json({
        error: "Could not deliver your message right now. Please try again or email tkirusigan@gmail.com directly.",
      });
    }

    return res.status(200).json({ ok: true, message: "Your message has been sent successfully." });
  } catch {
    return res.status(502).json({
      error: "Network error while sending message. Please try again or email tkirusigan@gmail.com directly.",
    });
  }
}
