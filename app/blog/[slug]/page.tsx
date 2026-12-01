import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import BlogHeader from "@/components/blog/BlogHeader";
import Comments from "@/components/blog/Comments";
import ReadingProgress from "@/components/blog/ReadingProgress";
import ShareButtons from "@/app/thoughts/[slug]/ShareButtons";
import { BLOG } from "@/components/blog/config";
import { getThoughtBySlug, getAllThoughtSlugs, getAllThoughtsMeta, formatDate } from "@/lib/thoughts";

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

  return (
    <>
      <ReadingProgress />
      <BlogHeader />

      <article className="container-x pt-14 md:pt-24 pb-10">
        <header className="max-w-4xl mx-auto">
          <div className="blog-rise flex flex-wrap items-center gap-3 mb-8 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.22em]">
            <span className="text-text-dim">No. {number}</span>
            <span className="text-text-dim">·</span>
            <span className="text-text-muted">{formatDate(post.date)}</span>
            <span className="text-text-dim">·</span>
            <span className="text-text-muted">{post.readingTime}</span>
            {post.tags.map((tag) => (
              <span key={tag} className="text-accent">
                {tag}
              </span>
            ))}
          </div>

          <h1
            className="blog-rise font-serif text-[clamp(2.6rem,7vw,6rem)] leading-[0.98] tracking-[-0.02em]"
            style={{ animationDelay: "0.08s" }}
          >
            {post.title}
          </h1>

          {post.subtitle && (
            <p
              className="blog-rise mt-6 md:mt-8 font-serif italic text-xl md:text-3xl leading-[1.3] text-text-muted max-w-3xl"
              style={{ animationDelay: "0.16s" }}
            >
              {post.subtitle}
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

        <div
          className="article-body max-w-3xl mx-auto mt-12 md:mt-20 font-serif text-lg md:text-xl leading-[1.6]"
          dangerouslySetInnerHTML={{ __html: post.contentHtml }}
        />

        <div className="max-w-3xl mx-auto mt-16 md:mt-24 pt-8 border-t border-rule">
          <ShareButtons title={post.title} url={`${BLOG.siteUrl}/blog/${slug}`} />
        </div>

        <Comments slug={slug} />

        {(newer || older) && (
          <nav className="max-w-5xl mx-auto mt-16 md:mt-24 grid grid-cols-1 md:grid-cols-2 gap-px bg-rule border border-rule">
            {older ? (
              <Link href={`/blog/${older.slug}`} className="group bg-bg-primary p-6 md:p-10">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-text-dim mb-3">← Previous essay</p>
                <p className="font-serif text-2xl md:text-3xl leading-tight group-hover:text-accent transition-colors">
                  {older.title}
                </p>
              </Link>
            ) : (
              <div className="bg-bg-primary hidden md:block" />
            )}
            {newer ? (
              <Link href={`/blog/${newer.slug}`} className="group bg-bg-primary p-6 md:p-10 md:text-right">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-text-dim mb-3">Next essay →</p>
                <p className="font-serif text-2xl md:text-3xl leading-tight group-hover:text-accent transition-colors">
                  {newer.title}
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
            All essays
          </Link>
        </div>
      </article>
    </>
  );
}
