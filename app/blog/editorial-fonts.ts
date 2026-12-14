import { Gloock, Source_Serif_4, Literata } from "next/font/google";

/*
  Tipografía editorial del blog (todas gratuitas, de Google Fonts, servidas desde la propia web):
  - Gloock: la cabecera "The In-Between" en gigante. Serifa gruesa y rotunda.
  - Source Serif 4: titulares. Sólida, sin trazos finos, se lee bien en pantalla.
  - Literata: texto de los ensayos. Pensada para leer mucho rato.
  - Geist (ya cargada en toda la web): menús, entradillas y botones.
*/

export const mastheadFont = Gloock({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--font-ed-mast",
  display: "swap",
});

export const headlineFont = Source_Serif_4({
  subsets: ["latin", "latin-ext"],
  weight: "variable",
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-ed-head",
  display: "swap",
});

export const editorialText = Literata({
  subsets: ["latin", "latin-ext"],
  weight: "variable",
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-ed-text",
  display: "swap",
});

export const editorialFonts = `${mastheadFont.variable} ${headlineFont.variable} ${editorialText.variable}`;
