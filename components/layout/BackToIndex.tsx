"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

// A dónde vuelve el botón según desde dónde llegó la persona (?from=...)
const DEFAULT = { href: "/menu", label: "Back to menu" };

function originFor(from: string) {
  if (from === "start") return { href: "/", label: "Back to start" };
  if (from === "blog") {
    // Volvemos a la página exacta del blog donde estabas (portada o ensayo)
    let path = "/blog";
    try {
      const saved = JSON.parse(sessionStorage.getItem("blog-return") || "null");
      if (saved && typeof saved.path === "string" && saved.path.startsWith("/blog")) path = saved.path;
    } catch {}
    return { href: path, label: "Back to the blog" };
  }
  return DEFAULT;
}

export default function BackToIndex() {
  const [back, setBack] = useState(DEFAULT);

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
        aria-label={back.label}
        className="hidden md:flex fixed top-6 left-6 md:top-8 md:left-10 z-40 group font-mono text-[11px] uppercase tracking-[0.25em] text-text-muted hover:text-accent transition-colors duration-500 items-center gap-2"
      >
        <span className="inline-block transition-transform duration-500 group-hover:-translate-x-1">
          ←
        </span>
        {back.label}
      </Link>

      {/* Móvil: ✕ (vuelve a donde estabas) */}
      <Link
        href={back.href}
        prefetch={true}
        aria-label={back.label}
        className="md:hidden fixed top-5 right-5 z-40 group flex items-center justify-center w-11 h-11 border border-rule bg-bg-primary/85 backdrop-blur-md active:bg-accent/15 active:border-accent transition-all duration-300"
      >
        <span className="font-sans text-xl text-text-primary group-active:text-accent leading-none transition-colors duration-300">
          ✕
        </span>
      </Link>
    </>
  );
}
