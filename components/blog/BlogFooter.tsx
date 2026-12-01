import Link from "next/link";
import { T } from "@/lib/i18n";
import { BLOG } from "./config";

export default function BlogFooter() {
  return (
    <footer className="container-x pb-10 pt-16 md:pt-24">
      <div className="border-t border-rule pt-8 grid grid-cols-1 md:grid-cols-3 gap-6 items-baseline">
        <p className="font-serif text-2xl">{BLOG.name}</p>
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-text-dim md:text-center">
          <T en="Written by" es="Escrito por" /> {BLOG.author} · Sevilla & Washington, D.C.
        </p>
        <div className="flex gap-6 md:justify-end font-mono text-[10px] uppercase tracking-[0.22em] text-text-muted">
          <Link href="/" className="hover:text-accent transition-colors"><T en="Home" es="Inicio" /></Link>
          <Link href="/portfolio" className="hover:text-accent transition-colors">Portfolio</Link>
          <Link href="/contact?from=blog" className="hover:text-accent transition-colors"><T en="Contact" es="Contacto" /></Link>
          <a href={BLOG.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
            LinkedIn ↗
          </a>
        </div>
      </div>
    </footer>
  );
}
