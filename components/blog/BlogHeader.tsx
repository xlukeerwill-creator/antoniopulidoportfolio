import Link from "next/link";
import { BLOG } from "./config";
import LangToggle from "@/components/layout/LangToggle";
import BlogNav from "./BlogNav";
import BlogMasthead from "./BlogMasthead";

/*
  Cabecera del blog.
  - En la portada (masthead): el nombre gigante que se encoge al hacer scroll
    hasta quedar como esta misma barra compacta (BlogMasthead).
  - En las demás páginas: directamente la barra compacta, fija arriba:
    "A." · el nombre · EN · ES, y debajo el menú (Subscribe · Essays · Write with us).
*/
export default function BlogHeader({ masthead = false }: { masthead?: boolean }) {
  if (masthead) return <BlogMasthead />;
  return (
    <header className="mast mast--compact">
      <div className="mast-bar container-x">
        <Link href="/" aria-label="Back to the start" className="blog-logo mast-logo">
          A<span className="text-accent">.</span>
        </Link>
        <Link href="/blog" className="mast-small">
          {BLOG.name}
        </Link>
        <LangToggle className="mast-lang text-text-primary" />
      </div>
      <BlogNav />
    </header>
  );
}
