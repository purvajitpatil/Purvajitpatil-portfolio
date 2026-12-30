export type ContactFields = { name: string; email: string; message: string };
export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

export const limits = { name: 100, email: 200, message: 4000 } as const;

/** Used by the form and again by the server. */
export function validateContact(input: ContactFields): ContactErrors {
  const errors: ContactErrors = {};
  if (!input.name) errors.name = "Enter your name.";
  else if (input.name.length > limits.name) errors.name = `Use at most ${limits.name} characters.`;
  if (input.email.length > limits.email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.email)) errors.email = "Enter an email address such as name@example.com.";
  if (input.message.length < 10) errors.message = "Write at least 10 characters.";
  else if (input.message.length > limits.message) errors.message = `Use at most ${limits.message} characters.`;
  return errors;
}

export type Forward = { url: string; body: Record<string, string> };
export type ContactAnswer = { ok?: boolean; code?: string; errors?: ContactErrors; forward?: Forward } | null;

/** Longest time in milliseconds that a visitor waits for the mail service. */
const PATIENCE = 90_000;

/** Hands a checked message to the mail service. FormSubmit delivers nothing until the owner of the mailbox has pressed the link in its first email. */
export async function forward({ url, body }: Forward): Promise<ContactAnswer> {
  try {
    const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(PATIENCE) });
    const result = (await response.json().catch(() => null)) as { success?: unknown; message?: unknown } | null;
    if (response.ok && String(result?.success) === "true") return { ok: true };
    return { ok: false, code: /activat/i.test(String(result?.message)) ? "not_activated" : "delivery_failed" };
  } catch {
    return { ok: false, code: "no_answer" };
  }
}
