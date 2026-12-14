import Link from "next/link";
import { T } from "@/lib/i18n";
import { BLOG } from "./config";

// Pie del blog: fondo negro, enlaces en columnas y el nombre en grande
export default function BlogFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="blog-footer">
      <div className="container-x">
        <div className="blog-footer-cols">
          <p className="blog-logo blog-footer-mark">
            A<span className="text-accent">.</span>
          </p>
          <div>
            <p className="blog-footer-head">
              <T en="Read" es="Leer" />
            </p>
            <Link href="/blog#posts"><T en="All essays" es="Todos los ensayos" /></Link>
            <Link href="/blog#subscribe"><T en="The newsletter" es="La newsletter" /></Link>
          </div>
          <div>
            <p className="blog-footer-head">
              <T en="Talk" es="Hablar" />
            </p>
            <Link href="/contact?from=blog"><T en="Contact" es="Contacto" /></Link>
            <Link href="/blog/write"><T en="Write with us" es="Escribe con nosotros" /></Link>
          </div>
          <div>
            <p className="blog-footer-head">
              <T en="Elsewhere" es="Más" />
            </p>
            <Link href="/"><T en="Home" es="Inicio" /></Link>
            <Link href="/portfolio">Portfolio</Link>
            <a href={BLOG.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
          </div>
        </div>

        <div className="blog-footer-legal">
          <span>© {year} {BLOG.author}</span>
          <span>Sevilla · Washington, D.C.</span>
        </div>

        <p className="blog-footer-word" aria-hidden>
          {BLOG.name}
        </p>
      </div>
    </footer>
  );
}
