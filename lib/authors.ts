/*
  Autores de The In-Between.
  Cada ensayo indica su autor en el front matter:  author: "antonio-pulido-saez"
  Si un ensayo no lo indica, se asume el autor por defecto.
  Para añadir un colaborador: copia la ficha de abajo, cambia el slug, los datos
  y la foto (en /public/images/authors/ o donde prefieras).
*/

export type Author = {
  slug: string;
  name: string;
  photo: string;
  /** Encuadre de la foto en el círculo (CSS object-position) */
  photoPosition?: string;
  role: { en: string; es: string };
  bio: { en: string; es: string };
  location?: string;
  links?: { label: string; href: string }[];
};

export const DEFAULT_AUTHOR = "antonio-pulido-saez";

const AUTHORS: Author[] = [
  {
    slug: "antonio-pulido-saez",
    name: "Antonio Pulido Sáez",
    photo: "/images/antonio-hero.png",
    photoPosition: "50% 8%",
    role: {
      en: "Founder & editor",
      es: "Fundador y editor",
    },
    bio: {
      en: "Lawyer by training, now a Technology Consultant at the Inter-American Development Bank and an MSc candidate in International Business & AI at The George Washington University. Writes about business, law and technology, and about living between Sevilla and Washington, D.C.",
      es: "Abogado de formación, hoy Technology Consultant en el Banco Interamericano de Desarrollo y estudiante del MSc en International Business & AI en The George Washington University. Escribe sobre negocios, derecho y tecnología, y sobre vivir entre Sevilla y Washington, D.C.",
    },
    location: "Sevilla · Washington, D.C.",
    links: [{ label: "LinkedIn", href: "https://linkedin.com/in/antoniopulidosaez/" }],
  },
];

export function getAuthor(slug?: string): Author {
  return AUTHORS.find((a) => a.slug === (slug || DEFAULT_AUTHOR)) ?? AUTHORS[0];
}

export function getAllAuthors(): Author[] {
  return AUTHORS;
}

export function authorHref(slug: string): string {
  return `/blog/authors/${slug}`;
}
