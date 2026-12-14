"use client";
import { useState } from "react";
import { useLang, pick, T } from "@/lib/i18n";

type State = "idle" | "sending" | "done" | "error";
type Field = "name" | "email" | "idea";

const TOPICS = [
  { id: "business", en: "Business", es: "Negocios" },
  { id: "law", en: "Law", es: "Derecho" },
  { id: "ai", en: "AI", es: "IA" },
  { id: "technology", en: "Technology", es: "Tecnología" },
  { id: "other", en: "Other", es: "Otro" },
] as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* Formulario de /blog/write: nombre, email, temas, la idea y la casilla de la newsletter */
export default function PitchForm() {
  const { lang } = useLang();
  const [state, setState] = useState<State>("idle");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [message, setMessage] = useState("");
  const [sentName, setSentName] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data = {
      name: String(form.get("name") || "").trim(),
      email: String(form.get("email") || "").trim(),
      idea: String(form.get("idea") || "").trim(),
      topics: form.getAll("topics").map(String),
      subscribe: form.get("subscribe") === "on",
      website: form.get("website"),
      lang,
    };

    // Comprobación antes de enviar: cada error debajo de su campo
    const next: Partial<Record<Field, string>> = {};
    if (!data.name) next.name = pick(lang, "Tell me your name.", "Dime tu nombre.");
    if (!EMAIL.test(data.email)) next.email = pick(lang, "That email doesn't look right.", "Ese email no parece correcto.");
    if (data.idea.length < 20)
      next.idea = pick(lang, "A few lines, please (at least 20 characters).", "Unas líneas, por favor (al menos 20 caracteres).");
    setErrors(next);
    if (Object.keys(next).length) {
      const first = e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`);
      first?.focus();
      return;
    }

    setState("sending");
    const res = await fetch("/api/pitches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).catch(() => null);
    if (res?.ok) {
      setSentName(data.name.split(" ")[0]);
      setState("done");
      return;
    }
    const body = res ? await res.json().catch(() => ({})) : {};
    setState("error");
    setMessage(
      body.error === "not_configured"
        ? pick(lang, "Pitches open very soon.", "Las propuestas abren muy pronto.")
        : pick(lang, "Something went wrong. Please try again.", "Algo ha fallado. Inténtalo de nuevo.")
    );
  }

  if (state === "done") {
    return (
      <div className="pitch-done" role="status">
        <p className="pitch-done-title">
          <T en={`Thank you, ${sentName}.`} es={`Gracias, ${sentName}.`} />
        </p>
        <p className="pitch-done-text">
          <T
            en="Your idea is with me. I'll reply by email."
            es="Tu idea ya me ha llegado. Te responderé por email."
          />
        </p>
      </div>
    );
  }

  const err = (f: Field) =>
    errors[f] ? (
      <p id={`${f}-error`} className="pitch-error">
        {errors[f]}
      </p>
    ) : null;

  return (
    <form onSubmit={submit} className="pitch-form" noValidate>
      {/* Trampa anti-bots: invisible para las personas */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <div className="pitch-row">
        <div className="pitch-field">
          <label htmlFor="pitch-name">
            <T en="Name" es="Nombre" />
          </label>
          <input
            id="pitch-name"
            name="name"
            autoComplete="name"
            maxLength={80}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
          />
          {err("name")}
        </div>
        <div className="pitch-field">
          <label htmlFor="pitch-email">Email</label>
          <input
            id="pitch-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            maxLength={200}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
          {err("email")}
        </div>
      </div>

      <fieldset className="pitch-field">
        <legend>
          <T en="Topics you're interested in" es="Temas que te interesan" />
        </legend>
        <div className="pitch-topics">
          {TOPICS.map((t) => (
            <label key={t.id} className="pitch-topic">
              <input type="checkbox" name="topics" value={t.id} />
              <span>
                <T en={t.en} es={t.es} />
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="pitch-field">
        <label htmlFor="pitch-idea">
          <T en="Your idea, in a few lines" es="Tu idea, en pocas líneas" />
        </label>
        <textarea
          id="pitch-idea"
          name="idea"
          rows={5}
          maxLength={2000}
          placeholder={pick(lang, "What would you write about, and why you?", "¿Sobre qué escribirías y por qué tú?")}
          aria-invalid={!!errors.idea}
          aria-describedby={errors.idea ? "idea-error" : undefined}
        />
        {err("idea")}
      </div>

      <label className="pitch-check">
        <input type="checkbox" name="subscribe" defaultChecked />
        <span>
          <T en="Subscribe me to the newsletter" es="Suscribirme a la newsletter" />
        </span>
      </label>

      <div className="pitch-actions">
        <button type="submit" disabled={state === "sending"}>
          {state === "sending" ? (
            <T en="Sending…" es="Enviando…" />
          ) : (
            <T en="Send my idea" es="Enviar mi idea" />
          )}
        </button>
        {state === "error" && (
          <p className="pitch-error" role="alert">
            {message}
          </p>
        )}
      </div>
    </form>
  );
}
