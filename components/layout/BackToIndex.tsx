"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang, pick } from "@/lib/i18n";
import LangToggle from "@/components/layout/LangToggle";

// A dónde vuelve el botón según desde dónde llegó la persona (?from=...)
const DEFAULT = { href: "/menu", label: "Back to menu", es: "Volver al menú" };

function originFor(from: string) {
  if (from === "start") return { href: "/", label: "Back to start", es: "Volver al inicio" };
  if (from === "blog") {
    // Volvemos a la página exacta del blog donde estabas (portada o ensayo)
    let path = "/blog";
    try {
      const saved = JSON.parse(sessionStorage.getItem("blog-return") || "null");
      if (saved && typeof saved.path === "string" && saved.path.startsWith("/blog")) path = saved.path;
    } catch {}
    return { href: path, label: "Back to the blog", es: "Volver al blog" };
  }
  return DEFAULT;
}

export default function BackToIndex() {
  const [back, setBack] = useState(DEFAULT);
  const { lang } = useLang();
  const label = pick(lang, back.label, back.es);

  useEffect(() => {
    const from = new URLSearchParams(window.location.search).get("from") || "";
    setBack(originFor(from));
  }, []);

  return (
    <>
      {/* Desktop: ← Back to ... */}
      <Link
        href={back.href}
        prefetch={true}
        aria-label={label}
        className="hidden md:flex fixed top-6 left-6 md:top-8 md:left-10 z-40 group font-mono text-[11px] uppercase tracking-[0.25em] text-text-muted hover:text-accent transition-colors duration-500 items-center gap-2"
      >
        <span className="inline-block transition-transform duration-500 group-hover:-translate-x-1">
          ←
        </span>
        {label}
      </Link>

      {/* Selector de idioma: arriba a la derecha (en móvil, a la izquierda de la ✕) */}
      <div className="fixed z-40 top-5 right-[76px] h-11 flex items-center md:top-8 md:right-10 md:h-auto text-text-muted">
        <LangToggle />
      </div>

      {/* Móvil: ✕ (vuelve a donde estabas) */}
      <Link
        href={back.href}
        prefetch={true}
        aria-label={label}
        className="md:hidden fixed top-5 right-5 z-40 group flex items-center justify-center w-11 h-11 border border-rule bg-bg-primary/85 backdrop-blur-md active:bg-accent/15 active:border-accent transition-all duration-300"
      >
        <span className="font-sans text-xl text-text-primary group-active:text-accent leading-none transition-colors duration-300">
          ✕
        </span>
      </Link>
    </>
  );
}
