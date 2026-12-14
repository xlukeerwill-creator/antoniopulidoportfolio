import Link from "next/link";
import Image from "next/image";
import type { ThoughtMeta } from "@/lib/thoughts";
import { getThoughtMetaEs } from "@/lib/thoughts";
import { getAuthor, authorHref } from "@/lib/authors";
import { T } from "@/lib/i18n";

/*
  Tarjeta de ensayo: imagen, titular centrado, entradilla, una línea corta
  y la firma. "feature" es la grande de la portada.
*/
export default function EssayCard({
  post,
  size = "default",
  priority = false,
  headingLevel = "h3",
}: {
  post: ThoughtMeta;
  size?: "feature" | "default";
  priority?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  const es = getThoughtMetaEs(post.slug);
  const author = getAuthor(post.author);
  const href = `/blog/${post.slug}`;
  const Heading = headingLevel;

  return (
    <article className={`card ${size === "feature" ? "card--feature" : ""}`} data-reveal>
      {post.cover && (
        <Link href={href} className="card-media" tabIndex={-1} aria-hidden>
          <Image
            src={post.cover}
            alt=""
            fill
            priority={priority}
            sizes={size === "feature" ? "(max-width: 767px) 100vw, 640px" : "(max-width: 767px) 100vw, 420px"}
            className="card-img"
          />
        </Link>
      )}
      <Heading className="card-title">
        <Link href={href}>
          <T en={post.title} es={es?.title || post.title} />
        </Link>
      </Heading>
      {post.subtitle && (
        <p className="card-dek">
          <T en={post.subtitle} es={es?.subtitle || post.subtitle} />
        </p>
      )}
      <p className="card-by">
        <T en="By" es="Por" />{" "}
        <Link href={authorHref(author.slug)}>{author.name}</Link>
      </p>
    </article>
  );
}
