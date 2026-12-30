import { profile } from "@/data/profile";
import { limits, validateContact, type ContactFields } from "@/lib/contact";
import { siteUrl } from "@/lib/site";

const WINDOW = 10 * 60 * 1000;
const PER_WINDOW = 5;
const MAX_BODY = limits.message * 4 + 2000;
/** Per server instance. It slows down a simple flood; it is not a full rate limiter. */
const recent = new Map<string, number[]>();

function tooMany(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) for (const [key, times] of recent) if (times.every((t) => now - t >= WINDOW)) recent.delete(key);
  return hits.length > PER_WINDOW;
}

const fail = (status: number, code: string, extra: object = {}) => Response.json({ ok: false, code, ...extra }, { status });
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

type Answer = "sent" | "not_activated" | "delivery_failed";

/** Resend when its three settings are there, otherwise FormSubmit on the live site. Elsewhere, such as in tests, nothing is sent. */
function delivery({ name, email, message }: ContactFields): (() => Promise<Answer>) | null {
  const { RESEND_API_KEY: key, CONTACT_TO_EMAIL: to, CONTACT_FROM_EMAIL: from, VERCEL_ENV } = process.env;
  const subject = `Portfolio message from ${name}`;
  const post = (url: string, headers: object, body: object) =>
    fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json", ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(15_000) });

  if (key && to && from) return async () => {
    const response = await post("https://api.resend.com/emails", { Authorization: `Bearer ${key}` }, { from, to, reply_to: email, subject, text: `${message}\n\n${name}\n${email}` });
    if (response.ok) return "sent";
    console.error("Contact form: Resend answered", response.status);
    return "delivery_failed";
  };

  if (VERCEL_ENV === "production") return async () => {
    /* FormSubmit ties a mailbox to the page that sends. Its owner confirms the pair once, with a link in an email. */
    const response = await post(`https://formsubmit.co/ajax/${to || profile.email}`, { Origin: siteUrl, Referer: `${siteUrl}/` }, { name, email, message, _subject: subject, _replyto: email, _template: "box", _captcha: "false" });
    const result = (await response.json().catch(() => null)) as { success?: unknown; message?: unknown } | null;
    if (response.ok && String(result?.success) === "true") return "sent";
    const why = String(result?.message ?? "");
    console.error("Contact form: FormSubmit answered", response.status, why.slice(0, 200));
    return /activat/i.test(why) ? "not_activated" : "delivery_failed";
  };
  return null;
}

export async function POST(request: Request) {
  /* Browsers send the origin with every POST. Another site may not use a visitor of its own to send mail here. */
  const origin = request.headers.get("origin");
  if (origin && (!URL.canParse(origin) || new URL(origin).host !== request.headers.get("host"))) return fail(403, "forbidden");
  if (!request.headers.get("content-type")?.startsWith("application/json")) return fail(415, "invalid");
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return fail(413, "too_large");
  const raw = await request.text();
  if (raw.length > MAX_BODY) return fail(413, "too_large");
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return fail(400, "invalid");
    body = parsed as Record<string, unknown>;
  } catch {
    return fail(400, "invalid");
  }

  const fields: ContactFields = { name: text(body.name).replace(/[\r\n]+/g, " "), email: text(body.email), message: text(body.message) };
  const errors = validateContact(fields);
  if (Object.keys(errors).length) return fail(422, "validation", { errors });
  /* A hidden field that only bots fill in. */
  if (text(body.website)) return fail(400, "invalid");

  const send = delivery(fields);
  if (!send) return fail(503, "not_configured");

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (tooMany(ip)) return fail(429, "rate_limited");

  try {
    const answer = await send();
    if (answer !== "sent") return fail(answer === "not_activated" ? 503 : 502, answer);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Contact form: delivery failed", error instanceof Error ? error.name : "unknown");
    return fail(502, "delivery_failed");
  }
}
