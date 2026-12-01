"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

/*
  Idioma de la web (inglés / español) con un botón EN · ES.
  - La primera vez se elige según el idioma del navegador (español → ES).
  - Después se recuerda la elección de cada visitante.
  - Uso en cualquier página:  <T en="Hello" es="Hola" />
    o, en componentes cliente:  const { lang } = useLang();
*/

export type Lang = "en" | "es";
const KEY = "aps-lang";

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({
  lang: "en",
  setLang: () => {},
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    // Siempre empieza en inglés; solo se recuerda el español durante la visita
    try {
      // ?lang=es en el enlace (p. ej. desde la newsletter en español) abre la web en español
      const fromUrl = new URLSearchParams(window.location.search).get("lang");
      if (fromUrl === "es" || fromUrl === "en") sessionStorage.setItem(KEY, fromUrl);
      if (sessionStorage.getItem(KEY) === "es") setLangState("es");
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      sessionStorage.setItem(KEY, l);
    } catch {}
  };

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

// Texto en los dos idiomas. Funciona también dentro de páginas de servidor.
export function T({ en, es }: { en: ReactNode; es: ReactNode }) {
  const { lang } = useLang();
  return <>{lang === "es" ? es : en}</>;
}

// HTML de un ensayo en los dos idiomas
export function LangHtml({ en, es, className }: { en: string; es?: string; className?: string }) {
  const { lang } = useLang();
  return <div className={className} dangerouslySetInnerHTML={{ __html: lang === "es" && es ? es : en }} />;
}

// Elige un valor según el idioma (para atributos: placeholder, aria-label…)
export function pick<V>(lang: Lang, en: V, es: V): V {
  return lang === "es" ? es : en;
}
