import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import BlogHeader from "@/components/blog/BlogHeader";
import CityScene from "@/components/blog/CityScene";
import Subscribe from "@/components/blog/Subscribe";
import { BLOG } from "@/components/blog/config";
import { getAllThoughtsMeta, getThoughtMetaEs, readingTimeLabelEs, formatDate, type ThoughtMeta } from "@/lib/thoughts";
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

type Numbered = ThoughtMeta & { number: string; es: ThoughtMeta | null };

export default function BlogIndex() {
  const posts = getAllThoughtsMeta();
  const total = posts.length;

  // Número cronológico: el más antiguo es 001
  const numbered: Numbered[] = posts.map((p, i) => ({
    ...p,
    number: String(total - i).padStart(3, "0"),
    es: getThoughtMetaEs(p.slug),
  }));

  // Agrupar por año manteniendo el orden (más reciente primero)
  const byYear: { year: string; posts: Numbered[] }[] = [];
  for (const p of numbered) {
    const year = p.date.slice(0, 4) || "—";
    const group = byYear.find((g) => g.year === year);
    if (group) group.posts.push(p);
    else byYear.push({ year, posts: [p] });
  }

  const latestSlug = numbered[0]?.slug;

  return (
    <>
      {/* Portada */}
      <section className="relative overflow-hidden blog-sky">
        <div className="blog-clouds" aria-hidden>
          <span style={{ top: "8%", width: 420, height: 120, animationDuration: "160s", animationDelay: "-40s" }} />
          <span style={{ top: "26%", width: 300, height: 90, animationDuration: "210s", animationDelay: "-130s" }} />
          <span style={{ top: "44%", width: 360, height: 100, animationDuration: "250s", animationDelay: "-70s" }} />
        </div>

        <BlogHeader />

        <div className="relative z-10 container-x pt-14 md:pt-20 text-center">
          <h1 className="blog-rise font-serif text-[clamp(3.2rem,10vw,8.5rem)] leading-[0.95] tracking-[-0.025em]">
            {BLOG.name}
          </h1>
          <p
            className="blog-rise mt-6 md:mt-8 mx-auto max-w-xl font-sans text-base md:text-xl leading-[1.6] text-text-muted"
            style={{ animationDelay: "0.1s" }}
          >
            <T en={BLOG.tagline} es={BLOG.taglineEs} />
          </p>
          <div className="blog-rise mt-8 md:mt-10" style={{ animationDelay: "0.2s" }}>
            <Link
              href="#posts"
              className="group inline-flex items-center gap-10 h-12 md:h-14 px-6 md:px-8 rounded-[10px] bg-text-primary text-bg-primary font-sans text-[15px] md:text-base hover:bg-accent transition-colors"
            >
              <T en="Read the blog" es="Leer el blog" />
              <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
          </div>
        </div>

        <div className="blog-rise relative z-10 container-x mt-10 md:mt-14 pb-12 md:pb-16" style={{ animationDelay: "0.3s" }}>
          <CityScene />
        </div>
      </section>

      {/* Ensayos */}
      <main id="posts" className="container-x pt-12 md:pt-20 scroll-mt-6">
        <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-rule mb-4">
          <p className="font-mono text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-text-muted"><T en="Essays" es="Ensayos" /></p>
          <p className="font-mono text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-text-muted">
            <T
              en={`${total} ${total === 1 ? "piece" : "pieces"} · newest first`}
              es={`${total} ${total === 1 ? "ensayo" : "ensayos"} · recientes primero`}
            />
          </p>
        </div>

        {total === 0 && <p className="font-serif italic text-2xl text-text-muted py-20"><T en="The first essay is on its way." es="El primer ensayo está en camino." /></p>}

        {byYear.map((group) => (
          <section key={group.year} className="grid grid-cols-1 md:grid-cols-[160px_1fr] lg:grid-cols-[220px_1fr] gap-x-10">
            <h2 className="font-serif text-4xl md:text-5xl text-text-dim pt-8 md:pt-10 md:sticky md:top-8 self-start">
              {group.year}
            </h2>

            <ul>
              {group.posts.map((post) => (
                <li key={post.slug} className="border-b border-rule last:border-b-0">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="group grid grid-cols-1 md:grid-cols-[1fr_220px] gap-6 md:gap-10 py-8 md:py-10"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-3 mb-4 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.22em]">
                        <span className="text-text-dim">{post.number}</span>
                        {post.slug === latestSlug && (
                          <span className="px-2 py-[3px] rounded-full bg-accent text-[#f4f0e6] tracking-[0.18em]"><T en="Latest" es="Nuevo" /></span>
                        )}
                        {post.tags.map((tag, k) => (
                          <span key={tag} className="text-accent">
                            <T en={tag} es={post.es?.tags[k] ?? tag} />
                          </span>
                        ))}
                      </div>

                      <h3 className="font-serif text-3xl md:text-5xl leading-[1.02] tracking-[-0.015em] transition-colors duration-500 group-hover:text-accent">
                        <T en={post.title} es={post.es?.title || post.title} />
                        <span className="hidden md:inline-block ml-3 text-accent opacity-0 -translate-x-2 transition-all duration-500 group-hover:opacity-100 group-hover:translate-x-0">
                          →
                        </span>
                      </h3>

                      {(post.excerpt || post.subtitle) && (
                        <p className="mt-4 max-w-2xl font-serif text-lg md:text-xl leading-[1.45] text-text-muted">
                          <T
                            en={post.excerpt || post.subtitle}
                            es={post.es?.excerpt || post.es?.subtitle || post.excerpt || post.subtitle}
                          />
                        </p>
                      )}

                      <p className="mt-5 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.22em] text-text-dim">
                        <T
                          en={`${formatDate(post.date)} · ${post.readingTime}`}
                          es={`${formatDate(post.date, "es")} · ${post.es?.readingTime ?? readingTimeLabelEs(post.readingTime)}`}
                        />
                      </p>
                    </div>

                    {post.cover && (
                      <div className="relative aspect-[4/3] md:aspect-[4/5] overflow-hidden rounded-[6px] bg-bg-secondary">
                        <Image
                          src={post.cover}
                          alt={post.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 220px"
                          className="object-cover grayscale-[35%] transition-all duration-700 group-hover:grayscale-0 group-hover:scale-[1.04]"
                          style={{ objectPosition: "center 70%" }}
                        />
                      </div>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <Subscribe />
      </main>
    </>
  );
}
