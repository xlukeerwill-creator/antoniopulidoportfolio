import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import BlogHeader from "@/components/blog/BlogHeader";
import Comments from "@/components/blog/Comments";
import ReadingProgress from "@/components/blog/ReadingProgress";
import AuthorAvatar from "@/components/blog/AuthorAvatar";
import EssayShare from "@/components/blog/EssayShare";
import EssayCard from "@/components/blog/EssayCard";
import { BLOG } from "@/components/blog/config";
import {
  getThoughtBySlug,
  getAllThoughtSlugs,
  getAllThoughtsMeta,
  formatLongDate,
  getThoughtEs,
  readingTimeLabelEs,
} from "@/lib/thoughts";
import { getAuthor, authorHref } from "@/lib/authors";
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
  const author = getAuthor(post.author);

  return {
    title: `${post.title} — ${BLOG.name}`,
    description,
    authors: [{ name: author.name, url: `${BLOG.siteUrl}${authorHref(author.slug)}` }],
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description,
      url,
      type: "article",
      publishedTime: post.date,
      authors: [author.name],
      tags: post.tags,
      images: post.cover
        ? [{ url: post.cover, width: 1200, height: 630, alt: post.title }]
        : [{ url: "/og-image.png", width: 1200, height: 630, alt: BLOG.name }],
    },
    twitter: { card: "summary_large_image", title: post.title, description },
  };
}

// Parte el ensayo por la mitad (antes de un subtítulo) para colocar la cita destacada
function splitAtMiddleHeading(html: string): [string, string] {
  const marks = [...html.matchAll(/<h2[\s>]/g)].map((m) => m.index ?? 0);
  if (marks.length < 2) return [html, ""];
  const at = marks[Math.floor(marks.length / 2)];
  return [html.slice(0, at), html.slice(at)];
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getThoughtBySlug(slug);
  if (!post) notFound();

  // Otros ensayos para "Más ensayos" (los más recientes)
  const more = getAllThoughtsMeta().filter((p) => p.slug !== slug).slice(0, 3);
  const es = await getThoughtEs(slug);
  const author = getAuthor(post.author);
  const firstName = author.name.split(" ")[0];

  const [enA, enB] = post.pullquote ? splitAtMiddleHeading(post.contentHtml) : [post.contentHtml, ""];
  const [esA, esB] = es && post.pullquote ? splitAtMiddleHeading(es.contentHtml) : [es?.contentHtml, ""];

  return (
    <>
      <ReadingProgress />
      <BlogHeader />

      <article className="essay">
        {/* Cabecera: titular centrado, entradilla y firma */}
        <header className="container-x essay-head">
          {post.tags[0] && (
            <p className="blog-rise essay-kicker">
              <T en={post.tags[0]} es={es?.tags[0] ?? post.tags[0]} />
            </p>
          )}
          <h1 className="blog-rise essay-title">
            <T en={post.title} es={es?.title || post.title} />
          </h1>

          {post.subtitle && (
            <p className="blog-rise essay-deck" style={{ animationDelay: "0.08s" }}>
              <T en={post.subtitle} es={es?.subtitle || post.subtitle} />
            </p>
          )}

          <div className="blog-rise essay-byline" style={{ animationDelay: "0.16s" }}>
            <Link href={authorHref(author.slug)} className="essay-byline-author">
              <AuthorAvatar author={author} size={40} priority />
              <span>
                <T en="By" es="Por" /> <span className="essay-byline-name">{author.name}</span>
              </span>
            </Link>
            <span className="essay-byline-meta">
              <time dateTime={post.date}>
                <T en={formatLongDate(post.date)} es={formatLongDate(post.date, "es")} />
              </time>
              <span aria-hidden> · </span>
              <T en={post.readingTime} es={es?.readingTime ?? readingTimeLabelEs(post.readingTime)} />
            </span>
          </div>
        </header>

        {/* Imagen protagonista */}
        {post.cover && (
          <figure className="essay-cover">
            <div className="essay-cover-frame">
              <Image
                src={post.cover}
                alt=""
                fill
                priority
                sizes="(max-width: 767px) 100vw, (max-width: 1600px) 92vw, 1480px"
                className="essay-cover-img"
              />
            </div>
          </figure>
        )}

        {/* Texto */}
        <div className="container-x">
          <div className="essay-col">
            <LangHtml className="essay-body" en={enA} es={esA} />

            {post.pullquote && enB && (
              <>
                <blockquote className="essay-pullquote" data-reveal>
                  <p>
                    <T en={post.pullquote} es={es?.pullquote || post.pullquote} />
                  </p>
                </blockquote>
                <LangHtml className="essay-body" en={enB} es={esB || undefined} />
              </>
            )}

            {/* Pie: temas y compartir */}
            <div className="essay-foot">
              <ul className="essay-tags" aria-label="Topics">
                {post.tags.map((tag, k) => (
                  <li key={tag}>
                    <T en={tag} es={es?.tags[k] ?? tag} />
                  </li>
                ))}
              </ul>
              <EssayShare title={post.title} url={`${BLOG.siteUrl}/blog/${slug}`} />
            </div>

            {/* Sobre el autor */}
            <aside className="essay-author" data-reveal>
              <Link href={authorHref(author.slug)} className="shrink-0" aria-label={author.name}>
                <AuthorAvatar author={author} size={72} />
              </Link>
              <div>
                <p className="essay-author-name">
                  <Link href={authorHref(author.slug)}>{author.name}</Link>
                </p>
                <p className="essay-author-bio">
                  <T en={author.bio.en} es={author.bio.es} />
                </p>
                <Link href={authorHref(author.slug)} className="essay-link">
                  <T en={`More essays by ${firstName}`} es={`Más ensayos de ${firstName}`} />
                  <span aria-hidden className="essay-link-arrow">→</span>
                </Link>
              </div>
            </aside>

            <p className="essay-invite" data-reveal>
              <T
                en={<>The In-Between is open to new voices. Have an essay in you? <Link href="/blog/write">Tell me about it</Link>.</>}
                es={<>The In-Between está abierto a nuevas voces. ¿Tienes un ensayo dentro? <Link href="/blog/write">Cuéntamelo</Link>.</>}
              />
            </p>

            <Comments slug={slug} />
          </div>

        </div>

        {more.length > 0 && (
          <section aria-labelledby="more-title" className="mt-20 md:mt-28">
            <h2 id="more-title" className="band" data-reveal>
              <T en="More essays" es="Más ensayos" />
            </h2>
            <div className="container-x card-grid">
              {more.map((p) => (
                <EssayCard key={p.slug} post={p} />
              ))}
            </div>
            <div className="mt-10 flex justify-center">
              <Link href="/blog#posts" className="pill-button">
                <T en="All essays" es="Todos los ensayos" />
              </Link>
            </div>
          </section>
        )}
      </article>
    </>
  );
}
