import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import BlogHeader from "@/components/blog/BlogHeader";
import Comments from "@/components/blog/Comments";
import Reaction from "@/components/blog/Reaction";
import ReadingProgress from "@/components/blog/ReadingProgress";
import ShareButtons from "@/app/thoughts/[slug]/ShareButtons";
import { BLOG } from "@/components/blog/config";
import { getThoughtBySlug, getAllThoughtSlugs, getAllThoughtsMeta, formatDate, getThoughtEs, getThoughtMetaEs, readingTimeLabelEs } from "@/lib/thoughts";
import { T, LangHtml } from "@/lib/i18n";

export async function generateStaticParams() {
  return getAllThoughtSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getThoughtBySlug(slug);
  if (!post) return { title: "Not found" };
  const description = post.excerpt || post.subtitle;
  const url = `${BLOG.siteUrl}/blog/${slug}`;

  return {
    title: `${post.title} — ${BLOG.name}`,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description,
      url,
      type: "article",
      publishedTime: post.date,
      tags: post.tags,
      images: post.cover
        ? [{ url: post.cover, width: 1200, height: 630, alt: post.title }]
        : [{ url: "/og-image.png", width: 1200, height: 630, alt: BLOG.name }],
    },
    twitter: { card: "summary_large_image", title: post.title, description },
  };
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getThoughtBySlug(slug);
  if (!post) notFound();

  // Anterior / siguiente (la lista viene de más reciente a más antiguo)
  const all = getAllThoughtsMeta();
  const index = all.findIndex((p) => p.slug === slug);
  const newer = index > 0 ? all[index - 1] : null;
  const older = index >= 0 && index < all.length - 1 ? all[index + 1] : null;
  const number = String(all.length - index).padStart(3, "0");
  const es = await getThoughtEs(slug);
  const newerEs = newer ? getThoughtMetaEs(newer.slug) : null;
  const olderEs = older ? getThoughtMetaEs(older.slug) : null;

  return (
    <>
      <ReadingProgress />
      <BlogHeader />

      <article className="container-x pt-14 md:pt-24 pb-10">
        <header className="max-w-4xl mx-auto">
          <div className="blog-rise flex flex-wrap items-center gap-3 mb-8 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.22em]">
            <span className="text-text-dim"><T en="No." es="Nº" /> {number}</span>
            <span className="text-text-dim">·</span>
            <span className="text-text-muted"><T en={formatDate(post.date)} es={formatDate(post.date, "es")} /></span>
            <span className="text-text-dim">·</span>
            <span className="text-text-muted"><T en={post.readingTime} es={es?.readingTime ?? readingTimeLabelEs(post.readingTime)} /></span>
            {post.tags.map((tag, k) => (
              <span key={tag} className="text-accent">
                <T en={tag} es={es?.tags[k] ?? tag} />
              </span>
            ))}
          </div>

          <h1
            className="blog-rise font-serif text-[clamp(2.6rem,7vw,6rem)] leading-[0.98] tracking-[-0.02em]"
            style={{ animationDelay: "0.08s" }}
          >
            <T en={post.title} es={es?.title || post.title} />
          </h1>

          {post.subtitle && (
            <p
              className="blog-rise mt-6 md:mt-8 font-serif italic text-xl md:text-3xl leading-[1.3] text-text-muted max-w-3xl"
              style={{ animationDelay: "0.16s" }}
            >
              <T en={post.subtitle} es={es?.subtitle || post.subtitle} />
            </p>
          )}
        </header>

        {post.cover && (
          <div
            className="blog-rise relative w-full max-w-6xl mx-auto aspect-[16/9] mt-12 md:mt-16 overflow-hidden rounded-[2px]"
            style={{ animationDelay: "0.24s" }}
          >
            <Image
              src={post.cover}
              alt={post.title}
              fill
              priority
              sizes="(max-width: 1200px) 100vw, 1200px"
              className="object-cover"
              style={{ objectPosition: "center 70%" }}
            />
          </div>
        )}

        <LangHtml
          className="article-body max-w-3xl mx-auto mt-12 md:mt-20 font-serif text-lg md:text-xl leading-[1.6]"
          en={post.contentHtml}
          es={es?.contentHtml}
        />

        <Reaction slug={slug} />

        <div className="max-w-3xl mx-auto mt-14 md:mt-16 pt-8 border-t border-rule">
          <ShareButtons title={post.title} url={`${BLOG.siteUrl}/blog/${slug}`} />
        </div>

        <Comments slug={slug} />

        {(newer || older) && (
          <nav className="max-w-5xl mx-auto mt-16 md:mt-24 grid grid-cols-1 md:grid-cols-2 gap-px bg-rule border border-rule">
            {older ? (
              <Link href={`/blog/${older.slug}`} className="group bg-bg-primary p-6 md:p-10">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-text-dim mb-3">← <T en="Previous essay" es="Ensayo anterior" /></p>
                <p className="font-serif text-2xl md:text-3xl leading-tight group-hover:text-accent transition-colors">
                  <T en={older.title} es={olderEs?.title || older.title} />
                </p>
              </Link>
            ) : (
              <div className="bg-bg-primary hidden md:block" />
            )}
            {newer ? (
              <Link href={`/blog/${newer.slug}`} className="group bg-bg-primary p-6 md:p-10 md:text-right">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-text-dim mb-3"><T en="Next essay" es="Siguiente ensayo" /> →</p>
                <p className="font-serif text-2xl md:text-3xl leading-tight group-hover:text-accent transition-colors">
                  <T en={newer.title} es={newerEs?.title || newer.title} />
                </p>
              </Link>
            ) : (
              <div className="bg-bg-primary hidden md:block" />
            )}
          </nav>
        )}

        <div className="mt-12 flex justify-center">
          <Link
            href="/blog"
            className="group inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-text-muted hover:text-accent transition-colors"
          >
            <span className="inline-block transition-transform duration-500 group-hover:-translate-x-1">←</span>
            <T en="All essays" es="Todos los ensayos" />
          </Link>
        </div>
      </article>
    </>
  );
}
