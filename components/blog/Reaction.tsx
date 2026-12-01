"use client";
import { useEffect, useState } from "react";
import { useLang, pick } from "@/lib/i18n";

/*
  Reacción de un toque al final de cada ensayo: "Esto me ha hecho pensar".
  El navegador recuerda si ya la has pulsado (se puede deshacer).
*/

export default function Reaction({ slug }: { slug: string }) {
  const { lang } = useLang();
  const key = `aps-react-${slug}`;
  const [count, setCount] = useState<number | null>(null);
  const [mine, setMine] = useState(false);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    try {
      setMine(localStorage.getItem(key) === "1");
    } catch {}
    fetch(`/api/reactions?slug=${encodeURIComponent(slug)}`)
      .then((r) => r.json())
      .then((d) => setCount(typeof d.count === "number" ? d.count : null))
      .catch(() => {});
  }, [slug, key]);

  async function toggle() {
    const next = !mine;
    setMine(next);
    if (next) setBurst((b) => b + 1);
    setCount((c) => (c === null ? c : Math.max(0, c + (next ? 1 : -1))));
    try {
      if (next) localStorage.setItem(key, "1");
      else localStorage.removeItem(key);
    } catch {}
    const res = await fetch("/api/reactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, delta: next ? 1 : -1 }),
    }).catch(() => null);
    const d = res?.ok ? await res.json().catch(() => null) : null;
    if (typeof d?.count === "number") setCount(d.count);
  }

  const others = count === null ? null : Math.max(0, count - 1);
  const note = mine
    ? others === null
      ? pick(lang, "Thanks for reading.", "Gracias por leer.")
      : others === 0
        ? pick(lang, "Thanks — you're the first.", "Gracias: has sido la primera persona.")
        : pick(
            lang,
            `Thanks — you and ${others} ${others === 1 ? "other reader" : "other readers"}.`,
            `Gracias. Tú y ${others} ${others === 1 ? "lector más" : "lectores más"}.`
          )
    : pick(lang, "Tap if this essay stayed with you.", "Pulsa si este ensayo se te ha quedado dentro.");

  return (
    <div className="max-w-3xl mx-auto mt-16 md:mt-24 flex flex-col items-center text-center">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={mine}
        className={`react-btn group relative inline-flex items-center gap-3 rounded-full border pl-3 pr-5 py-2.5 transition-colors duration-300 ${
          mine
            ? "bg-accent border-accent text-bg-primary"
            : "border-rule-strong text-text-primary hover:border-accent hover:text-accent"
        }`}
      >
        <span className="relative grid place-items-center w-8 h-8">
          {burst > 0 && (
            <span key={burst} className="react-burst" aria-hidden>
              {Array.from({ length: 8 }).map((_, i) => (
                <i key={i} style={{ ["--a" as string]: `${i * 45}deg` }} />
              ))}
            </span>
          )}
          <svg
            key={`b${burst}`}
            className={mine ? "react-pop" : ""}
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path
              d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2V16h5v-.2c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3Z"
              fill={mine ? "currentColor" : "none"}
              fillOpacity={mine ? 0.25 : 0}
            />
          </svg>
        </span>
        <span className="font-serif text-lg md:text-xl leading-none">
          {pick(lang, "This made me think", "Esto me ha hecho pensar")}
        </span>
        {count !== null && count > 0 && (
          <span
            className={`font-mono text-[11px] tracking-[0.15em] pl-3 border-l ${
              mine ? "border-bg-primary/40" : "border-rule-strong text-text-muted group-hover:text-accent"
            }`}
          >
            {count}
          </span>
        )}
      </button>
      <p className="mt-4 font-serif italic text-base md:text-lg text-text-muted min-h-[1.6em]">{note}</p>
    </div>
  );
}
