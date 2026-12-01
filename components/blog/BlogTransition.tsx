"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/*
  Transición "amanecer" al entrar al blog desde cualquier otra parte de la web.
  1. Una cortina oscura sube desde abajo con el nombre del blog.
  2. Se navega al blog.
  3. La cortina se tiñe de amanecer y se desvanece, mostrando el blog claro.
  Se monta una sola vez en el layout principal y detecta cualquier enlace a /blog.
*/

const NAME = "The In-Between";
const DAWN = "linear-gradient(to bottom, #0a0a0a 0%, #2a1a12 40%, #d98b67 70%, #f5c084 100%)";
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

async function playTransition(go: () => void, target: string) {
  const overlay = document.createElement("div");
  overlay.setAttribute("aria-hidden", "true");
  Object.assign(overlay.style, {
    position: "fixed",
    inset: "0",
    zIndex: "9999",
    background: "#0a0a0a",
    display: "grid",
    placeItems: "center",
    pointerEvents: "none",
    clipPath: "inset(100% 0 0 0)",
  } as CSSStyleDeclaration);

  const dawn = document.createElement("div");
  Object.assign(dawn.style, { position: "absolute", inset: "0", background: DAWN, opacity: "0" });

  const title = document.createElement("div");
  title.textContent = NAME;
  Object.assign(title.style, {
    position: "relative",
    fontFamily: "var(--font-serif), Georgia, serif",
    fontSize: "clamp(2.5rem, 7vw, 6rem)",
    letterSpacing: "-0.02em",
    color: "#ebe5d6",
    opacity: "0",
    transform: "translateY(16px)",
  });

  overlay.append(dawn, title);
  document.body.appendChild(overlay);

  // 1. La cortina sube
  await overlay.animate([{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)" }], {
    duration: 650,
    easing: "cubic-bezier(0.65, 0, 0.35, 1)",
    fill: "forwards",
  }).finished;
  title.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "translateY(0)" }], {
    duration: 500,
    easing: "cubic-bezier(0.16, 1, 0.3, 1)",
    fill: "forwards",
  });

  // 2. Navegar mientras la cortina tapa la pantalla
  go();
  await Promise.all([
    waitFor(() => window.location.pathname.startsWith(target) && !!document.querySelector(".blog-theme")),
    new Promise((r) => setTimeout(r, 550)),
  ]);
  window.scrollTo(0, 0);

  // 3. Amanecer y salida
  dawn.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "ease-in-out", fill: "forwards" });
  await title.animate([{ color: "#ebe5d6" }, { color: "#ffffff" }], { duration: 700, fill: "forwards" }).finished;
  title.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: "ease-out", fill: "forwards" });
  await overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 750, easing: "ease-out", fill: "forwards" }).finished;
  overlay.remove();
}

// Fundido a negro rápido para los cambios de página fuera del blog.
async function playFade(go: () => void, target: string, scrollY = 0) {
  const overlay = document.createElement("div");
  overlay.setAttribute("aria-hidden", "true");
  Object.assign(overlay.style, {
    position: "fixed", inset: "0", zIndex: "9999", pointerEvents: "none",
    background: "#0a0a0a", opacity: "0",
  } as CSSStyleDeclaration);
  document.body.appendChild(overlay);
  await overlay.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-in", fill: "forwards" }).finished;
  go();
  await waitFor(() => window.location.pathname === target);
  await new Promise((r) => setTimeout(r, 80));
  window.scrollTo(0, scrollY);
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
      if (samePage || (fromBlog && toBlog)) return; // dentro del blog: navegación normal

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
      const play = returning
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
