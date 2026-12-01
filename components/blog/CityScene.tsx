"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { BLOG } from "./config";

/*
  Ilustración de portada: arrastra para pasar de Sevilla a Washington.
  Las dos imágenes están superpuestas y se funden según la posición (0 → 1).
  Se puede arrastrar sobre la ilustración, mover el control o usar las flechas.
*/

export default function CityScene() {
  const [value, setValue] = useState(0); // 0 = Sevilla, 1 = Washington
  const [touched, setTouched] = useState(false);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; v: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);

  // Pequeña pista al cargar: amaga con viajar y vuelve
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const start = performance.now() + 900;
    const tick = (t: number) => {
      const p = (t - start) / 1600;
      if (p >= 0 && p <= 1) setValue(0.22 * Math.sin(Math.PI * p));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const stop = () => cancelAnimationFrame(raf);
    window.addEventListener("pointerdown", stop, { once: true });
    return () => {
      stop();
      window.removeEventListener("pointerdown", stop);
    };
  }, []);

  const set = (v: number) => {
    setTouched(true);
    setValue(Math.min(1, Math.max(0, v)));
  };

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, v: value };
    setDragging(true);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current || !box.current) return;
    const width = box.current.offsetWidth || 1;
    set(drag.current.v + (e.clientX - drag.current.x) / (width * 0.8));
  };
  const onPointerUp = () => {
    drag.current = null;
    setDragging(false);
  };

  const { from, to } = BLOG.scenes;

  return (
    <div className="relative w-full max-w-5xl mx-auto">
      <div
        ref={box}
        className="relative w-full aspect-[16/9] md:aspect-[2/1] cursor-grab active:cursor-grabbing select-none touch-pan-y"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <Image
          src={from.src}
          alt={`Illustration: ${from.label}`}
          fill
          priority
          draggable={false}
          sizes="(max-width: 1024px) 100vw, 1024px"
          className="object-contain pointer-events-none"
          style={{ transition: dragging ? "none" : "opacity 0.5s ease, transform 0.5s ease", opacity: 1 - value, transform: `translateX(${-value * 2}%) scale(${1 - value * 0.02})` }}
        />
        <Image
          src={to.src}
          alt={`Illustration: ${to.label}`}
          fill
          draggable={false}
          sizes="(max-width: 1024px) 100vw, 1024px"
          className="object-contain pointer-events-none"
          style={{ transition: dragging ? "none" : "opacity 0.5s ease, transform 0.5s ease", opacity: value, transform: `translateX(${(1 - value) * 2}%) scale(${0.98 + value * 0.02})` }}
        />
      </div>

      {/* Control */}
      <div className="mx-auto max-w-2xl mt-4 md:mt-6 px-2">
        <input
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={value}
          onChange={(e) => set(parseFloat(e.target.value))}
          aria-label={`Travel from ${from.label} to ${to.label}`}
          className="scene-range"
          style={{ ["--fill" as string]: `${value * 100}%` }}
        />
        <div className="mt-3 flex items-center justify-between font-sans text-sm text-text-muted">
          <span className={value < 0.5 ? "text-text-primary" : ""}>{from.label}</span>
          <span className="hidden sm:inline">{touched ? " " : "Drag to travel"}</span>
          <div className="flex items-center gap-4">
            <span className={value >= 0.5 ? "text-text-primary" : ""}>{to.label}</span>
            <button type="button" aria-label={`Go to ${from.label}`} onClick={() => set(0)} className="text-lg hover:text-accent transition-colors">
              ←
            </button>
            <button type="button" aria-label={`Go to ${to.label}`} onClick={() => set(1)} className="text-lg hover:text-accent transition-colors">
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
