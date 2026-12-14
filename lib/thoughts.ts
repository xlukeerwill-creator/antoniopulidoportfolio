import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";
import readingTime from "reading-time";
import { DEFAULT_AUTHOR } from "./authors";

const thoughtsDirectory = path.join(process.cwd(), "content/thoughts");

/*
  BORRADORES (draft: true en el front matter)
  Se ven SOLO en local (npm run dev) y en las vistas previas de Vercel
  (VERCEL_ENV=preview). En cualquier otro caso —la web real incluida— no existen
  para ninguna página (portada, ensayo, autor, sitemap, enlaces directos...).
  Si faltara la variable de Vercel, se ocultan: ante la duda, ocultos.
*/
export const SHOW_DRAFTS =
  process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development";

function isHiddenDraft(data: { draft?: unknown }): boolean {
  return data.draft === true && !SHOW_DRAFTS;
}

// ¿El ensayo (en inglés) es un borrador oculto? La traducción sigue al original.
function isHiddenSlug(slug: string): boolean {
  if (SHOW_DRAFTS || !fs.existsSync(thoughtsDirectory)) return false;
  const file = fs.readdirSync(thoughtsDirectory).find((f) => f.endsWith(".md") && fileNameToSlug(f) === slug);
  if (!file) return false;
  return isHiddenDraft(matter(fs.readFileSync(path.join(thoughtsDirectory, file), "utf8")).data);
}

export type ThoughtMeta = {
  slug: string;
  title: string;
  subtitle: string;
  date: string;
  tags: string[];
  excerpt: string;
  cover?: string;
  pullquote?: string;
  /** Slug del autor (lib/authors.ts). Por defecto, Antonio. */
  author: string;
  /** Borrador: solo visible fuera de producción */
  draft: boolean;
  readingTime: string;
};

export type Thought = ThoughtMeta & {
  contentHtml: string;
};

// Helper: extrae el slug del nombre del archivo
// "2026-04-21-the-lawyer-learning-to-code.md" → "the-lawyer-learning-to-code"
function fileNameToSlug(fileName: string): string {
  const withoutExt = fileName.replace(/\.md$/, "");
  // Si el archivo empieza con fecha YYYY-MM-DD-, la quitamos del slug
  return withoutExt.replace(/^\d{4}-\d{2}-\d{2}-/, "");
}

// Devuelve la metadata de todos los artículos, ordenados por fecha descendente
export function getAllThoughtsMeta(): ThoughtMeta[] {
  if (!fs.existsSync(thoughtsDirectory)) return [];

  const fileNames = fs.readdirSync(thoughtsDirectory).filter((f) => f.endsWith(".md"));

  const allThoughts = fileNames.flatMap((fileName) => {
    const slug = fileNameToSlug(fileName);
    const fullPath = path.join(thoughtsDirectory, fileName);
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);
    if (isHiddenDraft(data)) return [];
    const stats = readingTime(content);

    return [{
      slug,
      title: data.title || "Untitled",
      subtitle: data.subtitle || "",
      date: data.date || "",
      tags: data.tags || [],
      excerpt: data.excerpt || "",
      cover: data.cover || undefined,
      pullquote: data.pullquote || undefined,
      author: data.author || DEFAULT_AUTHOR,
      draft: data.draft === true,
      readingTime: stats.text, // p.ej. "3 min read"
    } as ThoughtMeta];
  });

  // Ordenar por fecha descendente (los más recientes primero)
  return allThoughts.sort((a, b) => (a.date < b.date ? 1 : -1));
}

// Devuelve un artículo completo por su slug (metadata + HTML renderizado)
export async function getThoughtBySlug(slug: string): Promise<Thought | null> {
  if (!fs.existsSync(thoughtsDirectory)) return null;

  const fileNames = fs.readdirSync(thoughtsDirectory).filter((f) => f.endsWith(".md"));
  const fileName = fileNames.find((f) => fileNameToSlug(f) === slug);

  if (!fileName) return null;

  const fullPath = path.join(thoughtsDirectory, fileName);
  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(fileContents);
  if (isHiddenDraft(data)) return null;
  const stats = readingTime(content);

  const processedContent = await remark().use(html).process(content);
  const contentHtml = processedContent.toString();

  return {
    slug,
    title: data.title || "Untitled",
    subtitle: data.subtitle || "",
    date: data.date || "",
    tags: data.tags || [],
    excerpt: data.excerpt || "",
    cover: data.cover || undefined,
    pullquote: data.pullquote || undefined,
    author: data.author || DEFAULT_AUTHOR,
    draft: data.draft === true,
    readingTime: stats.text,
    contentHtml,
  };
}

// Devuelve todos los slugs disponibles (para generateStaticParams)
export function getAllThoughtSlugs(): string[] {
  if (!fs.existsSync(thoughtsDirectory)) return [];
  const fileNames = fs.readdirSync(thoughtsDirectory).filter((f) => f.endsWith(".md"));
  return fileNames
    .filter((f) => !isHiddenDraft(matter(fs.readFileSync(path.join(thoughtsDirectory, f), "utf8")).data))
    .map((f) => fileNameToSlug(f));
}

// Formatea la fecha: "2026-04-21" → "21 APR 2026" (o "21 ABR 2026" en español)
export function formatDate(dateString: string, lang: "en" | "es" = "en"): string {
  if (!dateString) return "";
  // Se lee en UTC para que la fecha no se mueva un día según la zona horaria
  const date = new Date(`${dateString.slice(0, 10)}T00:00:00Z`);
  const day = date.getUTCDate().toString().padStart(2, "0");
  const month = date
    .toLocaleString(lang === "es" ? "es-ES" : "en-US", { month: "short", timeZone: "UTC" })
    .replace(".", "")
    .toUpperCase();
  const year = date.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

// Fecha larga para la firma: "May 13, 2026" / "13 de mayo de 2026"
export function formatLongDate(dateString: string, lang: "en" | "es" = "en"): string {
  if (!dateString) return "";
  const date = new Date(`${dateString.slice(0, 10)}T00:00:00Z`);
  return date.toLocaleDateString(lang === "es" ? "es-ES" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/* ---------- Versiones en español ----------
   Cada ensayo puede tener su traducción en content/thoughts/es/ con el MISMO
   nombre de archivo. Si no existe, se muestra la versión en inglés. */

const thoughtsDirectoryEs = path.join(thoughtsDirectory, "es");

function readingTimeEs(content: string): string {
  const minutes = Math.max(1, Math.round(readingTime(content).minutes));
  return `${minutes} min de lectura`;
}

function findEsFile(slug: string): string | null {
  if (!fs.existsSync(thoughtsDirectoryEs)) return null;
  const fileName = fs
    .readdirSync(thoughtsDirectoryEs)
    .filter((f) => f.endsWith(".md"))
    .find((f) => fileNameToSlug(f) === slug);
  return fileName ? path.join(thoughtsDirectoryEs, fileName) : null;
}

// Metadatos en español de un ensayo (o null si no hay traducción)
export function getThoughtMetaEs(slug: string): ThoughtMeta | null {
  if (isHiddenSlug(slug)) return null;
  const file = findEsFile(slug);
  if (!file) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  return {
    slug,
    title: data.title || "",
    subtitle: data.subtitle || "",
    date: data.date || "",
    tags: data.tags || [],
    excerpt: data.excerpt || "",
    cover: data.cover || undefined,
    pullquote: data.pullquote || undefined,
    author: data.author || DEFAULT_AUTHOR,
    draft: data.draft === true,
    readingTime: readingTimeEs(content),
  };
}

// Ensayo completo en español (o null si no hay traducción)
export async function getThoughtEs(slug: string): Promise<Thought | null> {
  const file = findEsFile(slug);
  if (!file) return null;
  const meta = getThoughtMetaEs(slug);
  if (!meta) return null;
  const { content } = matter(fs.readFileSync(file, "utf8"));
  const processed = await remark().use(html).process(content);
  return { ...meta, contentHtml: processed.toString() };
}

// Tiempo de lectura en español para un ensayo en inglés (si no hay traducción)
export function readingTimeLabelEs(enLabel: string): string {
  const m = enLabel.match(/\d+/);
  return m ? `${m[0]} min de lectura` : enLabel;
}
