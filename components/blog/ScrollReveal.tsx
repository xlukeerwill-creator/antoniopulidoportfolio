"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/*
  Aparición suave al hacer scroll, al estilo Colossus: los bloques marcados con
  data-reveal que todavía no se ven suben 14px y aparecen, una sola vez.
  - Lo que ya está en pantalla al llegar no se toca (no hay parpadeo).
  - Si llegan varios a la vez (una fila de tarjetas), entran escalonados.
  - Con "reducir movimiento" no hace nada: todo se ve directamente.
*/
export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const pending = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]")).filter(
      (el) => !el.classList.contains("reveal-in") && el.getBoundingClientRect().top > window.innerHeight * 0.92
    );
    pending.forEach((el) => el.classList.add("reveal-pending"));

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .map((e) => e.target as HTMLElement)
          .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
        visible.forEach((el, i) => {
          el.style.transitionDelay = `${Math.min(i, 3) * 70}ms`;
          el.classList.add("reveal-in");
          el.classList.remove("reveal-pending");
          io.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    pending.forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      // Si se sale de la página antes de verlos, que no se queden ocultos
      pending.forEach((el) => el.classList.remove("reveal-pending"));
    };
  }, [pathname]);

  return null;
}
