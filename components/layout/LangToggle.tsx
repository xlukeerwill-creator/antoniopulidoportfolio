"use client";
import { useLang, type Lang } from "@/lib/i18n";

// Selector EN · ES discreto, integrado en la cabecera de cada página.
// Toma el color del texto de alrededor; el idioma activo va subrayado en burdeos.
export default function LangToggle({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();

  const option = (l: Lang, label: string) => (
    <button
      type="button"
      onClick={() => setLang(l)}
      aria-pressed={lang === l}
      aria-label={l === "en" ? "English" : "Español"}
      className={`py-1 transition-opacity duration-300 ${
        lang === l
          ? "opacity-100 underline decoration-[#a8371f] decoration-2 underline-offset-[6px]"
          : "opacity-50 hover:opacity-100"
      }`}
    >
      {label}
    </button>
  );

  return (
    <span className={`inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] ${className}`}>
      {option("en", "EN")}
      <span aria-hidden className="opacity-40">·</span>
      {option("es", "ES")}
    </span>
  );
}
