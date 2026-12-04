export interface ContactDraft {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactValidationErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContactDraft(draft: ContactDraft): ContactValidationErrors {
  const errors: ContactValidationErrors = {};

  if (!draft.name.trim() || draft.name.trim().length < 2) {
    errors.name = "Please enter your name (at least 2 characters).";
  }

  if (!draft.email.trim() || !EMAIL_PATTERN.test(draft.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!draft.subject.trim() || draft.subject.trim().length < 3) {
    errors.subject = "Please add a short subject (at least 3 characters).";
  }

  if (!draft.message.trim() || draft.message.trim().length < 10) {
    errors.message = "Please enter a message of at least 10 characters.";
  }

  return errors;
}

export function buildMailtoHref(recipientEmail: string, draft: ContactDraft): string {
  const subject = encodeURIComponent(draft.subject.trim());
  const body = encodeURIComponent(
    `Hi Kirusigan,\n\n${draft.message.trim()}\n\n—\nFrom: ${draft.name.trim()} (${draft.email.trim()})`
  );
  return `mailto:${recipientEmail}?subject=${subject}&body=${body}`;
}
