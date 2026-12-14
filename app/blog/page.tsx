import Link from "next/link";
import type { Metadata } from "next";
import BlogHeader from "@/components/blog/BlogHeader";
import CityScene from "@/components/blog/CityScene";
import Subscribe from "@/components/blog/Subscribe";
import EssayCard from "@/components/blog/EssayCard";
import WriteWithUs from "@/components/blog/WriteWithUs";
import { BLOG } from "@/components/blog/config";
import { getAllThoughtsMeta } from "@/lib/thoughts";
import { T } from "@/lib/i18n";

export const metadata: Metadata = {
  title: `${BLOG.name} — ${BLOG.author}`,
  description: BLOG.tagline,
  alternates: { canonical: `${BLOG.siteUrl}/blog` },
  openGraph: {
    title: BLOG.name,
    description: BLOG.tagline,
    url: `${BLOG.siteUrl}/blog`,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: BLOG.name }],
  },
};

export default function BlogIndex() {
  const posts = getAllThoughtsMeta();
  const [lead, ...others] = posts;
  // Columnas laterales de la portada: hasta 2 ensayos a cada lado
  const left = others.filter((_, i) => i % 2 === 0).slice(0, 2);
  const right = others.filter((_, i) => i % 2 === 1).slice(0, 2);
  const rest = others.slice(left.length + right.length); // el resto, en la retícula de abajo

  return (
    <>
      <BlogHeader masthead />

      {/* Cabecera de la publicación: el nombre en grande y una fila de menú */}
      <section className="container-x masthead">
        <h1 className="blog-rise masthead-title">{BLOG.name}</h1>
        <nav className="blog-rise masthead-nav" style={{ animationDelay: "0.08s" }} aria-label="Sections">
          <Link href="#subscribe" className="masthead-nav-accent">
            <T en="Subscribe" es="Suscríbete" />
          </Link>
          <Link href="#posts">
            <T en="Essays" es="Ensayos" />
          </Link>
          <Link href="#write">
            <T en="Write with us" es="Colabora" />
          </Link>
        </nav>
      </section>

      {/* Portada: el último ensayo grande en el centro y los demás a los lados */}
      <main id="posts" className="container-x scroll-mt-24">
        {!lead ? (
          <p className="py-24 text-center font-serif italic text-2xl text-text-muted">
            <T en="The first essay is on its way." es="El primer ensayo está en camino." />
          </p>
        ) : (
          <div className="front">
            <div className="front-lead">
              <EssayCard post={lead} size="feature" headingLevel="h2" priority />
            </div>
            <div className="front-col front-left">
              {left.map((p) => (
                <EssayCard key={p.slug} post={p} headingLevel="h2" />
              ))}
              <Subscribe variant="card" />
            </div>
            <div className="front-col front-right">
              {right.map((p) => (
                <EssayCard key={p.slug} post={p} headingLevel="h2" />
              ))}
              <WriteWithUs />
            </div>
          </div>
        )}
      </main>

      {rest.length > 0 && (
        <section aria-labelledby="more-title" className="mt-16 md:mt-24">
          <h2 id="more-title" className="band">
            <T en="More essays" es="Más ensayos" />
          </h2>
          <div className="container-x card-grid">
            {rest.map((p) => (
              <EssayCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}

      {/* Sevilla → Washington */}
      <section aria-labelledby="between-title" className="mt-16 md:mt-24">
        <h2 id="between-title" className="band">
          Sevilla <span aria-hidden>→</span> Washington, D.C.
        </h2>
        <div className="relative overflow-hidden blog-sky">
          <div className="blog-clouds" aria-hidden>
            <span style={{ top: "8%", width: 420, height: 120, animationDuration: "160s", animationDelay: "-40s" }} />
            <span style={{ top: "30%", width: 300, height: 90, animationDuration: "210s", animationDelay: "-130s" }} />
          </div>
          <div className="relative z-10 container-x pt-10 md:pt-14 pb-12 md:pb-16">
            <CityScene />
          </div>
        </div>
      </section>
    </>
  );
}
