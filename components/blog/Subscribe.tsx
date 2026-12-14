"use client";
import { useState } from "react";
import { useLang, pick, T } from "@/lib/i18n";

type State = "idle" | "sending" | "done" | "error";

export default function Subscribe({ variant = "band" }: { variant?: "band" | "card" }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");
  const { lang } = useLang();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setState("sending");
    const res = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, lang, website: form.get("website") }),
    }).catch(() => null);
    if (res?.ok) {
      setState("done");
      return;
    }
    const data = res ? await res.json().catch(() => ({})) : {};
    setState("error");
    setMessage(
      data.error === "invalid_email"
        ? pick(lang, "That email doesn't look right.", "Ese email no parece correcto.")
        : data.error === "not_configured"
          ? pick(lang, "Subscriptions open very soon.", "La suscripción abre muy pronto.")
          : pick(lang, "Something went wrong. Please try again.", "Algo ha fallado. Inténtalo de nuevo.")
    );
  }

  if (variant === "card") {
    // Tarjeta compacta para la retícula de la portada
    return (
      <section id="subscribe" className="sub-card scroll-mt-28" data-reveal>
        <h2 className="sub-card-title">
          <T en="The newsletter" es="La newsletter" />
        </h2>
        <p className="sub-card-text">
          <T
            en="Every new essay in your inbox, in English or Spanish. Reply to any email and it reaches me."
            es="Cada ensayo nuevo en tu email, en inglés o en español. Responde a cualquier email y me llega a mí."
          />
        </p>
        {state === "done" ? (
          <p className="sub-card-done">
            <T en="Thank you — you're on the list." es="Gracias, ya estás en la lista." />
          </p>
        ) : (
          <form onSubmit={submit} className="sub-card-form">
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <label htmlFor="subscribe-email" className="sr-only">
              Email
            </label>
            <input
              id="subscribe-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={pick(lang, "Your email", "Tu email")}
              autoComplete="email"
            />
            <button type="submit" disabled={state === "sending"}>
              {state === "sending" ? pick(lang, "Subscribing…", "Suscribiendo…") : pick(lang, "Subscribe", "Suscribirme")}
            </button>
            {state === "error" && <p className="sub-card-error">{message}</p>}
          </form>
        )}
      </section>
    );
  }

  return (
    <section id="subscribe" className="scroll-mt-6 mt-20 md:mt-28 rounded-[14px] bg-bg-secondary px-6 py-10 md:px-14 md:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-8 lg:gap-16 items-center">
        <div>
          <p className="font-mono text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-accent mb-4">Newsletter</p>
          <h2 className="font-serif text-4xl md:text-5xl leading-[1.02] tracking-[-0.015em]">
            <T en="New essays, straight to your inbox." es="Nuevos ensayos, directos a tu email." />
          </h2>
          <p className="mt-4 font-sans text-base md:text-lg text-text-muted max-w-md">
            <T en="One email when something new is out. No spam, unsubscribe anytime." es="Un email cuando publique algo nuevo. Sin spam, y te puedes dar de baja cuando quieras." />
          </p>
        </div>

        {state === "done" ? (
          <p className="font-serif italic text-2xl md:text-3xl">
            <T en="Thank you — you're on the list." es="Gracias, ya estás en la lista." />
          </p>
        ) : (
          <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3">
            {/* Campo oculto anti-bots */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <label htmlFor="subscribe-email" className="sr-only">
              Email
            </label>
            <input
              id="subscribe-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="flex-1 h-12 md:h-14 px-4 rounded-[10px] bg-bg-primary border border-rule-strong font-sans text-base outline-none focus:border-text-primary transition-colors"
            />
            <button
              type="submit"
              disabled={state === "sending"}
              className="h-12 md:h-14 px-6 rounded-[10px] bg-accent text-white font-sans text-base hover:bg-accent-hover transition-colors disabled:opacity-60"
            >
              {state === "sending" ? pick(lang, "Subscribing…", "Suscribiendo…") : pick(lang, "Subscribe", "Suscribirme")}
            </button>
            {state === "error" && <p className="sm:basis-full text-sm text-accent">{message}</p>}
          </form>
        )}
      </div>
    </section>
  );
}
