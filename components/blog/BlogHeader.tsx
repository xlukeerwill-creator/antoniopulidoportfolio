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

/*
  Cabecera del blog: fina y fija arriba, con una línea negra debajo.
  - Izquierda: el logo "A." (vuelve a la entrada) y los enlaces.
  - Centro: el nombre del blog (se oculta en la portada, que ya lo muestra en grande).
  - Derecha: idioma, LinkedIn y Suscríbete.
  En la portada es discreta: solo "A." y EN · ES (el menú va bajo el nombre grande).
*/
export default function BlogHeader({ masthead = false }: { masthead?: boolean }) {
  return (
    <header className={`blog-bar ${masthead ? "blog-bar--quiet" : ""}`}>
      <div className="blog-bar-inner container-x">
        <div className="blog-bar-left">
          <Link href="/" aria-label="Back to the start" className="blog-logo text-[30px] leading-none">
            A<span className="text-accent">.</span>
          </Link>
          <nav className={masthead ? "hidden" : "hidden md:flex items-center"} aria-label="Blog">
            <Link href="/blog#posts" className="blog-bar-link">
              <T en="Essays" es="Ensayos" />
            </Link>
            <Link href="/portfolio" className="blog-bar-link">
              Portfolio
            </Link>
          </nav>
        </div>

        <div className="blog-bar-center">
          {!masthead && (
            <Link href="/blog" className="blog-bar-title">
              {BLOG.name}
            </Link>
          )}
        </div>

        <div className="blog-bar-right">
          <LangToggle className="px-1 text-text-primary" />
          <a
            href={BLOG.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className={`${masthead ? "hidden" : "hidden md:grid"} w-10 h-10 place-items-center text-text-primary hover:text-accent transition-colors`}
          >
            <LinkedInIcon />
          </a>
          {!masthead && (
          <Link href="/blog#subscribe" className="blog-bar-subscribe">
            <span className="hidden sm:inline">
              <T en="Subscribe" es="Suscríbete" />
            </span>
            <span className="sm:hidden" aria-hidden>
              <MailIcon />
            </span>
            <span className="sr-only sm:hidden">
              <T en="Subscribe" es="Suscríbete" />
            </span>
          </Link>
          )}
        </div>
      </div>
    </header>
  );
}
