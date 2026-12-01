import Link from "next/link";
import { T } from "@/lib/i18n";
import { BLOG } from "./config";
import LangToggle from "@/components/layout/LangToggle";

function LinkedInIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11.25H3V9.75Zm6.5 0h3.83v1.54h.06c.53-1.01 1.84-2.08 3.79-2.08 4.05 0 4.8 2.67 4.8 6.13V21h-4v-5.01c0-1.2-.02-2.74-1.67-2.74-1.67 0-1.93 1.3-1.93 2.65V21h-4V9.75Z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
    </svg>
  );
}

// Cabecera del blog (fondo claro)
export default function BlogHeader() {
  return (
    <header className="container-x relative z-20 flex items-center justify-between pt-6 md:pt-8">
      <Link href="/" aria-label="Back to the start" className="font-serif text-3xl leading-none hover:opacity-70 transition-opacity">
        A<span className="text-accent">.</span>
      </Link>
      <nav className="flex items-center gap-2 md:gap-3">
        <Link href="/blog#posts" className="px-2 md:px-3 py-2 font-sans text-sm md:text-[15px] hover:text-accent transition-colors">
          <T en="Posts" es="Ensayos" />
        </Link>
        <Link href="/portfolio" className="hidden sm:inline px-3 py-2 font-sans text-sm md:text-[15px] hover:text-accent transition-colors">
          Portfolio
        </Link>
        <LangToggle className="px-1 md:px-2 text-text-primary" />
        <a
          href={BLOG.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
          className="w-10 h-10 md:w-11 md:h-11 grid place-items-center rounded-[10px] border border-rule-strong hover:border-text-primary transition-colors"
        >
          <LinkedInIcon />
        </a>
        <Link
          href="/blog#subscribe"
          aria-label="Subscribe"
          className="h-10 md:h-11 inline-flex items-center gap-3 px-3 sm:px-4 md:px-5 rounded-[10px] bg-accent text-[#f4f0e6] font-sans text-sm md:text-[15px] hover:bg-accent-hover transition-colors"
        >
          <span className="hidden sm:inline">
            <T en="Subscribe" es="Suscríbete" />
          </span>
          <MailIcon />
        </Link>
      </nav>
    </header>
  );
}
