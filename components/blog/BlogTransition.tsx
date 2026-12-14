"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/*
  Transiciones de página de toda la web (se monta una vez en el layout principal):
  - Entrar al blog: cortina negra con el nombre del blog (playTransition).
  - Cualquier otro cambio de página: fundido a negro rápido (playFade).
  - Dentro del blog (portada <-> ensayos): fundido corto en blanco (color del fondo del blog).
  - Enlaces a secciones de la misma página: desplazamiento suave.
*/

const NAME = "The In-Between";
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function waitFor(check: () => boolean, timeout = 4000) {
  return new Promise<void>((resolve) => {
    const start = performance.now();
    const tick = () => {
      if (check() || performance.now() - start > timeout) resolve();
      else requestAnimationFrame(tick);
    };
    tick();
  });
}

// Entrada al blog: cortina negra.
// 1. La cortina negra sube desde abajo y cubre la pantalla.
// 2. "The In-Between" sube desde una máscara, como el nombre del portfolio.
// 3. Se cambia de página por detrás.
// 4. El título sale hacia arriba y la cortina sigue subiendo hasta
//    desaparecer por arriba, descubriendo el blog. Todo en una dirección.
async function playTransition(go: () => void, target: string) {
  const ease = "cubic-bezier(0.76, 0, 0.24, 1)";
  const easeOut = "cubic-bezier(0.16, 1, 0.3, 1)";

  const curtain = document.createElement("div");
  curtain.setAttribute("aria-hidden", "true");
  Object.assign(curtain.style, {
    position: "fixed", inset: "0", zIndex: "9999", pointerEvents: "none",
    background: "#0a0a0a", display: "grid", placeItems: "center",
    transform: "translateY(100%)",
  } as CSSStyleDeclaration);

  const mask = document.createElement("div");
  Object.assign(mask.style, { overflow: "hidden", padding: "0.1em 0.2em" } as CSSStyleDeclaration);
  const title = document.createElement("div");
  title.textContent = NAME;
  Object.assign(title.style, {
    fontFamily: "var(--font-serif), Georgia, serif",
    fontSize: "clamp(2.6rem, 8vw, 6.5rem)",
    letterSpacing: "-0.02em", lineHeight: "1.05", color: "#ebe5d6",
    whiteSpace: "nowrap", transform: "translateY(110%)",
  } as CSSStyleDeclaration);
  mask.appendChild(title);
  curtain.appendChild(mask);
  document.body.appendChild(curtain);

  // 1. Sube la cortina
  await curtain.animate([{ transform: "translateY(100%)" }, { transform: "translateY(0%)" }], {
    duration: 750, easing: ease, fill: "forwards",
  }).finished;

  // 2. Aparece el título
  title.animate([{ transform: "translateY(110%)" }, { transform: "translateY(0%)" }], {
    duration: 800, easing: easeOut, fill: "forwards",
  });

  // 3. Cambio de página mientras se lee
  go();
  await Promise.all([
    waitFor(() => window.location.pathname.startsWith(target) && !!document.querySelector(".blog-theme")),
    new Promise((r) => setTimeout(r, 1000)),
  ]);
  window.scrollTo(0, 0);

  // 4. Sale el título y la cortina sigue su camino hacia arriba
  await title.animate([{ transform: "translateY(0%)" }, { transform: "translateY(-110%)" }], {
    duration: 450, easing: "cubic-bezier(0.7, 0, 0.84, 0)", fill: "forwards",
  }).finished;
  await curtain.animate([{ transform: "translateY(0%)" }, { transform: "translateY(-100%)" }], {
    duration: 850, easing: ease, fill: "forwards",
  }).finished;
  curtain.remove();
}

async function playFade(go: () => void, target: string, scrollY = 0, color = "#0a0a0a", hash = "") {
  const overlay = document.createElement("div");
  overlay.setAttribute("aria-hidden", "true");
  Object.assign(overlay.style, {
    position: "fixed", inset: "0", zIndex: "9999", pointerEvents: "none",
    background: color, opacity: "0",
  } as CSSStyleDeclaration);
  document.body.appendChild(overlay);
  await overlay.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-in", fill: "forwards" }).finished;
  go();
  await waitFor(() => window.location.pathname === target);
  await new Promise((r) => setTimeout(r, 80));
  const anchor = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  if (anchor) window.scrollTo(0, anchor.getBoundingClientRect().top + window.scrollY - 16);
  else window.scrollTo(0, scrollY);
  await overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: "ease-out", fill: "forwards" }).finished;
  overlay.remove();
}

// Desplazamiento suave hasta un elemento de la misma página
function smoothScrollTo(el: HTMLElement) {
  const startY = window.scrollY;
  const targetY = el.getBoundingClientRect().top + window.scrollY - 16;
  const distance = targetY - startY;
  const duration = Math.min(1400, Math.max(600, Math.abs(distance) * 0.6));
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    window.scrollTo(0, startY + distance * ease(t));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export default function BlogTransition() {
  const router = useRouter();

  useEffect(() => {
    // Marca la visita: si alguien entra por cualquier página, al ir a la home
    // no se le vuelve a mostrar el preloader.
    if (window.location.pathname !== "/") {
      try {
        sessionStorage.setItem("aps-visited", "1");
      } catch {}
    }
    let running = false;

    const onClick = (e: MouseEvent) => {
      if (running || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest?.("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const toBlog = url.pathname === "/blog" || url.pathname.startsWith("/blog/");
      const fromBlog = window.location.pathname.startsWith("/blog");
      const entering = toBlog && !fromBlog; // web -> blog
      const samePage = url.pathname === window.location.pathname;
      const returning = entering && new URLSearchParams(window.location.search).get("from") === "blog";

      // Enlace a una sección de la misma página: desplazamiento suave
      if (samePage && url.hash) {
        const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (el) {
          e.preventDefault();
          e.stopPropagation();
          if (reduced()) el.scrollIntoView();
          else smoothScrollTo(el);
          history.replaceState(null, "", url.hash);
        }
        return;
      }
      if (samePage) return;
      const insideBlog = fromBlog && toBlog; // p. ej. portada -> ensayo: fundido en blanco

      // Al salir del blog, recordamos dónde estabas para poder volver ahí
      if (fromBlog && !toBlog) {
        try {
          sessionStorage.setItem("blog-return", JSON.stringify({ path: window.location.pathname, y: window.scrollY }));
        } catch {}
      }

      // Tomamos el control del clic (también frente a otras transiciones de la web)
      e.preventDefault();
      e.stopPropagation();
      const href = url.pathname + url.search + url.hash;

      // Volver al blog desde una página abierta desde el blog: sin amanecer,
      // fundido corto y de vuelta al mismo punto donde estabas
      let back = 0;
      if (returning) {
        try {
          const saved = JSON.parse(sessionStorage.getItem("blog-return") || "null");
          if (saved && saved.path === url.pathname) back = saved.y || 0;
        } catch {}
      }

      if (reduced()) {
        router.push(href, { scroll: !returning });
        if (returning) setTimeout(() => window.scrollTo(0, back), 50);
        return;
      }
      running = true;
      router.prefetch(url.pathname);
      const play = insideBlog
        ? playFade(() => router.push(href, { scroll: false }), url.pathname, 0, "#ffffff", url.hash)
        : returning
          ? playFade(() => router.push(href, { scroll: false }), url.pathname, back)
          : entering
            ? playTransition(() => router.push(href), "/blog")
            : playFade(() => router.push(href), url.pathname);
      play.finally(() => {
        running = false;
      });
    };

    document.addEventListener("click", onClick, true); // fase de captura
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return null;
}
