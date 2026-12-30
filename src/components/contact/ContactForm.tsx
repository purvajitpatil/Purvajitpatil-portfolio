"use client";
import { ArrowRight } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { profile } from "@/data/profile";
import { forward, limits, validateContact, type ContactAnswer, type ContactErrors, type ContactFields } from "@/lib/contact";

type State = { kind: "idle" | "sending" | "slow" | "sent" } | { kind: "error"; text: string; mail: string };

const REASONS: Record<string, string> = {
  not_configured: "The form is not connected to a mailbox yet, so nothing was sent.",
  not_activated: "The mailbox behind this form is not confirmed yet, so nothing was delivered.",
  no_answer: "The mail service did not answer, so the message may not have arrived.",
  rate_limited: "Too many messages in a short time. Nothing was sent.",
};

export function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [state, setState] = useState<State>({ kind: "idle" });

  const read = (): ContactFields => {
    const data = new FormData(form.current!);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    return { name: get("name"), email: get("email"), message: get("message") };
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const fields = read();
    const found = validateContact(fields);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      setState({ kind: "idle" });
      return;
    }
    setState({ kind: "sending" });
    setTimeout(() => setState((now) => (now.kind === "sending" ? { kind: "slow" } : now)), 6000);
    const mail = `mailto:${profile.email}?subject=${encodeURIComponent(`Message from ${fields.name}`)}&body=${encodeURIComponent(`${fields.message}\n\n${fields.name}\n${fields.email}`)}`;
    try {
      const website = String(new FormData(form.current!).get("website") ?? "");
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...fields, website }) });
      let result = (await response.json().catch(() => null)) as ContactAnswer;
      if (response.ok && result?.forward) result = await forward(result.forward);
      if (response.ok && result?.ok) {
        form.current?.reset();
        setState({ kind: "sent" });
        return;
      }
      if (result?.errors) setErrors(result.errors);
      setState({ kind: "error", mail, text: REASONS[result?.code ?? ""] ?? "The message could not be delivered. Nothing was sent." });
    } catch {
      setState({ kind: "error", mail, text: "The server could not be reached. Nothing was sent." });
    }
  };

  const field = (name: keyof ContactFields, label: string, rest: object) => {
    const props = { id: `contact-${name}`, name, className: "field", maxLength: limits[name], required: true, "aria-invalid": Boolean(errors[name]), "aria-describedby": errors[name] ? `contact-${name}-error` : undefined, ...rest };
    return (
      <div>
        <label htmlFor={props.id} className="text-sm text-ink/85">{label}</label>
        {name === "message" ? <textarea rows={4} {...props} /> : <input {...props} />}
        {errors[name] && <p id={`contact-${name}-error`} className="mt-2 text-sm text-amber">{errors[name]}</p>}
      </div>
    );
  };

  const busy = state.kind === "sending" || state.kind === "slow";
  return (
    <form ref={form} onSubmit={submit} noValidate className="relative space-y-7">
      {field("name", "Name", { autoComplete: "name" })}
      {field("email", "Email", { type: "email", autoComplete: "email", inputMode: "email" })}
      {field("message", "Message", { className: "field resize-y" })}
      <div aria-hidden="true" className="absolute -left-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <button type="submit" disabled={busy} className="btn btn-solid w-full sm:w-auto">{busy ? "Sending..." : "Send message"}<ArrowRight size={16} className="right" aria-hidden="true" /></button>
      <div role="status" aria-live="polite" className="min-h-6">
        {state.kind === "slow" && <p className="text-ink/85">Still sending. The mail service can take a minute.</p>}
        {state.kind === "sent" && <p className="text-cyan">Message delivered. Thank you, I will reply by email.</p>}
        {state.kind === "error" && <p className="text-amber">{state.text} <a href={state.mail} className="wire text-ink">Send it from your own email app</a></p>}
      </div>
    </form>
  );
}
