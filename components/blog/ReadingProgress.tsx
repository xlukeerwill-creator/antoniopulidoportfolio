"use client";
import { useEffect, useState } from "react";

// Barra fina arriba que muestra cuánto del artículo llevas leído
export default function ReadingProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <div className="fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none" aria-hidden>
      <div className="h-full bg-accent origin-left" style={{ transform: `scaleX(${progress})` }} />
    </div>
  );
}
