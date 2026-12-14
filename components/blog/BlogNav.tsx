import Link from "next/link";
import { T } from "@/lib/i18n";

// Fila de menú del blog: Subscribe (en rojo) · Essays · Write with us
export default function BlogNav({ home = false }: { home?: boolean }) {
  return (
    <nav className="container-x masthead-nav" aria-label="Blog">
      <Link href={home ? "#subscribe" : "/blog#subscribe"} className="masthead-nav-accent">
        <T en="Subscribe" es="Suscríbete" />
      </Link>
      <Link href={home ? "#posts" : "/blog#posts"}>
        <T en="Essays" es="Ensayos" />
      </Link>
      <Link href="/blog/write">
        <T en="Write with us" es="Colabora" />
      </Link>
    </nav>
  );
}
