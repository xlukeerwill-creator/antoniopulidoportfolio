"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { BLOG } from "./config";
import LangToggle from "@/components/layout/LangToggle";
import BlogNav from "./BlogNav";

/*
  Cabecera de la portada que se encoge al hacer scroll (al estilo Colossus, pero suave):
  - Arriba del todo: "The In-Between" ocupa todo el ancho.
  - Al bajar, el nombre se hace pequeño ligado al scroll hasta colocarse en el centro
    de la barra; la fila del menú sube con la página y se queda fija debajo.
  - La cabecera es "sticky" con un margen negativo igual a la altura del nombre grande,
    así que se queda fija justo cuando el encogimiento termina. Solo se mueven
    transform (sin recalcular la página), en cada fotograma, sin saltos.
  - Con "reducir movimiento": sin animación, directamente la barra compacta (ver CSS).
*/
export default function BlogMasthead() {
  const headerRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const smallRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const header = headerRef.current, bar = barRef.current, wrap = wrapRef.current;
    const title = titleRef.current, small = smallRef.current;
    if (!header || !bar || !wrap || !title || !small) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let D = 0, t0 = 0, endTop = 0, endScale = 1, frame = 0;

    const measure = () => {
      title.style.transform = "";
      bar.style.transform = "";
      D = wrap.offsetHeight; // lo que se encoge la cabecera
      t0 = wrap.offsetTop + title.offsetTop; // posición inicial del nombre dentro de la cabecera
      const h = title.offsetHeight;
      // Termina exactamente del tamaño y en el sitio del nombre pequeño de la barra
      endScale = small.offsetWidth / title.offsetWidth;
      endTop = small.offsetTop + small.offsetHeight / 2 - (endScale * h) / 2;
      header.style.top = `${-D}px`;
      update();
    };

    const update = () => {
      frame = 0;
      const y = Math.min(Math.max(window.scrollY, 0), D);
      const p = D > 0 ? y / D : 1;
      // La barra (A. y EN · ES) se queda arriba mientras la cabecera sube
      bar.style.transform = `translate3d(0, ${y}px, 0)`;
      // El nombre: se encoge de forma lineal y sube un poco más al final (p²),
      // para no rozar "A." ni "EN · ES" mientras todavía es ancho
      const top = t0 + (endTop - t0) * p * p;
      const scale = 1 + (endScale - 1) * p;
      title.style.transform = `translate3d(0, ${y + top - t0}px, 0) scale(${scale})`;
      header.dataset.compact = p >= 1 ? "true" : "false";
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <header ref={headerRef} className="mast mast--home" data-compact="false">
      <div ref={barRef} className="mast-bar container-x">
        <Link href="/" aria-label="Back to the start" className="blog-logo mast-logo">
          A<span className="text-accent">.</span>
        </Link>
        {/* Hueco del nombre pequeño: el grande se coloca aquí al encogerse */}
        <Link ref={smallRef} href="/blog" className="mast-small" tabIndex={-1} aria-hidden>
          {BLOG.name}
        </Link>
        <LangToggle className="mast-lang text-text-primary" />
      </div>
      <div ref={wrapRef} className="blog-rise mast-title-wrap container-x">
        <h1 ref={titleRef} className="mast-title">
          <Link href="/blog">{BLOG.name}</Link>
        </h1>
      </div>
      <BlogNav home />
    </header>
  );
}
