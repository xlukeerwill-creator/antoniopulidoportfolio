import { notFound } from "next/navigation";
import type { Metadata } from "next";
import BlogHeader from "@/components/blog/BlogHeader";
import AuthorAvatar from "@/components/blog/AuthorAvatar";
import EssayCard from "@/components/blog/EssayCard";
import { BLOG } from "@/components/blog/config";
import { getAllAuthors, authorHref } from "@/lib/authors";
import { getAllThoughtsMeta } from "@/lib/thoughts";
import { T } from "@/lib/i18n";

export function generateStaticParams() {
  return getAllAuthors().map((a) => ({ slug: a.slug }));
}

function findAuthor(slug: string) {
  return getAllAuthors().find((a) => a.slug === slug) ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const author = findAuthor(slug);
  if (!author) return { title: "Not found" };
  const url = `${BLOG.siteUrl}${authorHref(slug)}`;
  return {
    title: `${author.name} — ${BLOG.name}`,
    description: author.bio.en,
    alternates: { canonical: url },
    openGraph: { title: author.name, description: author.bio.en, url, type: "profile", images: [{ url: author.photo }] },
  };
}

export default async function AuthorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const author = findAuthor(slug);
  if (!author) notFound();
  const essays = getAllThoughtsMeta().filter((p) => p.author === slug);

  return (
    <>
      <BlogHeader />

      <main>
        <section className="container-x author-head">
          <div className="blog-rise author-id">
            <AuthorAvatar author={author} size={96} priority />
            <h1 className="author-name">{author.name}</h1>
            <p className="author-role">
              <T en={author.role.en} es={author.role.es} />
              {author.location && <> · {author.location}</>}
            </p>
            {author.links && author.links.length > 0 && (
              <p className="author-links">
                {author.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="essay-link">
                    {l.label} <span aria-hidden className="essay-link-arrow">↗</span>
                  </a>
                ))}
              </p>
            )}
          </div>
          <p className="blog-rise author-bio" style={{ animationDelay: "0.08s" }}>
            <T en={author.bio.en} es={author.bio.es} />
          </p>
        </section>

        <section aria-labelledby="author-essays-title" className="mt-14 md:mt-20">
          <h2 id="author-essays-title" className="band" data-reveal>
            <T en="All essays" es="Todos los ensayos" />
          </h2>
          <div className="container-x card-grid">
            {essays.map((p, i) => (
              <EssayCard key={p.slug} post={p} priority={i < 3} />
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
