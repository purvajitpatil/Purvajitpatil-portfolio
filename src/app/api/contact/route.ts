import { profile } from "@/data/profile";
import { limits, validateContact, type ContactFields, type Forward } from "@/lib/contact";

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

/** Sends with Resend. Needs a key and a sender on a domain of one's own. */
async function resend(key: string, from: string, to: string, { name, email, message }: ContactFields) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, reply_to: email, subject: `Portfolio message from ${name}`, text: `${message}\n\n${name}\n${email}` }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) console.error("Contact form: Resend answered", response.status);
  return response.ok;
}

/**
 * The free mail services take messages from the page only, not from a server. The page sends on what has been checked here.
 * Web3Forms needs a key, which is no secret. FormSubmit needs none, but it is slow.
 */
function handover({ name, email, message }: ContactFields, to: string): Forward {
  const subject = `Portfolio message from ${name}`;
  const { WEB3FORMS_KEY } = process.env;
  return WEB3FORMS_KEY
    ? { url: "https://api.web3forms.com/submit", body: { access_key: WEB3FORMS_KEY, subject, from_name: name, name, email, message } }
    : { url: `https://formsubmit.co/ajax/${to}`, body: { name, email, message, _subject: subject, _replyto: email, _template: "box", _captcha: "false" } };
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

  const { RESEND_API_KEY: key, CONTACT_TO_EMAIL: to, CONTACT_FROM_EMAIL: from, VERCEL_ENV } = process.env;
  const direct = Boolean(key && to && from);
  /* Only the live site hands messages on, so that tests and previews do not fill the mailbox. */
  if (!direct && VERCEL_ENV !== "production") return fail(503, "not_configured");

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (tooMany(ip)) return fail(429, "rate_limited");

  if (!direct) return Response.json({ ok: true, forward: handover(fields, to || profile.email) });

  try {
    return (await resend(key!, from!, to!, fields)) ? Response.json({ ok: true }) : fail(502, "delivery_failed");
  } catch (error) {
    console.error("Contact form: delivery failed", error instanceof Error ? error.name : "unknown");
    return fail(502, "delivery_failed");
  }
}
