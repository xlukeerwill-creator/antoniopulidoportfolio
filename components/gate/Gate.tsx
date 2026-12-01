"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { skyAt } from "@/components/blog/sky";
import "./gate.css";
import LangToggle from "@/components/layout/LangToggle";
import { T } from "@/lib/i18n";

/*
  Pantalla de entrada: saludo personal + dos puertas (Portfolio / Blog).
  - Saludo bilingüe (Sevilla + D.C.).
  - La puerta del blog lleva un trozo del cielo del blog a la hora actual.
*/

type Props = {
  latestTitle?: string | null;
  latestTitleEs?: string | null;
};

export default function Gate({ latestTitle, latestTitleEs }: Props) {
  const [now, setNow] = useState<{ hour: number } | null>(null);

  useEffect(() => {
    const update = () => {
      const d = new Date();
      setNow({ hour: d.getHours() + d.getMinutes() / 60 });
    };
    update();
    const id = setInterval(update, 30_000);
    return () => clearInterval(id);
  }, []);

  const sky = skyAt(now?.hour ?? 12);

  // Móvil: no hay "hover", así que al tocar una puerta se activa el mismo efecto
  const [touched, setTouched] = useState<"portfolio" | "blog" | null>(null);
  const touchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touch = (door: "portfolio" | "blog") => ({
    "data-touched": touched === door ? "true" : undefined,
    onTouchStart: () => {
      if (touchTimer.current) clearTimeout(touchTimer.current);
      setTouched(door);
    },
    onTouchEnd: () => {
      touchTimer.current = setTimeout(() => setTouched(null), 900);
    },
    onTouchCancel: () => {
      touchTimer.current = setTimeout(() => setTouched(null), 900);
    },
  });
  useEffect(() => () => {
    if (touchTimer.current) clearTimeout(touchTimer.current);
  }, []);

  return (
    <section className="min-h-[100svh] bg-bg-primary text-text-primary container-x pt-6 md:pt-8 pb-8 flex flex-col">
      {/* Barra superior */}
      <div className="gate-rise flex items-baseline justify-between pb-4 border-b border-rule font-mono text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-text-muted">
        <span>A. Pulido Sáez</span>
        <span className="flex items-baseline gap-5">
          <span className="hidden sm:inline">Sevilla · Washington, D.C.</span>
          <LangToggle className="text-text-primary" />
        </span>
      </div>

      {/* Saludo */}
      <div className="pt-10 md:pt-12 lg:pt-14 max-w-4xl">
        <p className="gate-rise font-serif italic text-accent text-2xl md:text-3xl mb-4" style={{ animationDelay: "0.05s" }}>
          <T en="Hola — hello there." es="Hello — hola, ¿qué tal?" />
        </p>
        <h1
          className="gate-rise font-serif text-[clamp(2.2rem,4.4vw,4.25rem)] leading-[1.02] tracking-[-0.02em]"
          style={{ animationDelay: "0.12s" }}
        >
          <T
            en="I'm Antonio. Lawyer by training, working where business, law and technology meet."
            es="Soy Antonio. Abogado de formación, trabajo donde se cruzan los negocios, el derecho y la tecnología."
          />
        </h1>
        <p
          className="gate-rise mt-6 md:mt-8 font-mono text-[11px] uppercase tracking-[0.25em] text-text-muted"
          style={{ animationDelay: "0.2s" }}
        >
          <T en="Where would you like to start?" es="¿Por dónde quieres empezar?" />
        </p>
      </div>

      {/* Las dos puertas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mt-8 md:mt-10 flex-1 md:max-h-[420px]">
        {/* Portfolio */}
        <Link
          href="/portfolio"
          {...touch("portfolio")}
          className="gate-rise gate-door group relative overflow-hidden border border-rule-strong min-h-[220px] md:min-h-[320px] flex"
          style={{ animationDelay: "0.3s" }}
        >
          <div className="absolute inset-y-0 right-0 w-[48%] md:w-[46%] overflow-hidden">
            <Image
              src="/images/antonio-hero.png"
              alt="Antonio Pulido Sáez"
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover object-top grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-[1.03] group-data-[touched=true]:grayscale-0 group-data-[touched=true]:scale-[1.03] group-data-[touched=true]:duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-bg-primary via-bg-primary/30 to-transparent" />
          </div>
          <div className="relative z-10 flex flex-col justify-between p-6 md:p-8 w-[62%]">
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-text-dim">01</span>
            <div>
              <h2 className="font-serif text-4xl md:text-6xl leading-none transition-colors duration-500 group-hover:text-accent group-data-[touched=true]:text-accent">
                <T en="The Portfolio" es="El Portfolio" />
              </h2>
              <p className="mt-3 font-sans text-sm md:text-base text-text-muted max-w-xs">
                <T en="Who I am, where I've worked and what I'm building toward." es="Quién soy, dónde he trabajado y hacia dónde voy." />
              </p>
              <span className="mt-5 inline-flex items-center gap-3 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.25em]">
                <T en="Enter" es="Entrar" />
                <span className="inline-block transition-transform duration-500 group-hover:translate-x-2 group-data-[touched=true]:translate-x-2">→</span>
              </span>
            </div>
          </div>
        </Link>

        {/* Blog */}
        <Link
          href="/blog"
          {...touch("blog")}
          className="gate-rise gate-door group relative overflow-hidden border border-rule-strong min-h-[220px] md:min-h-[320px] flex"
          style={{ animationDelay: "0.4s" }}
        >
          <div
            className="absolute inset-0 transition-opacity duration-700 opacity-70 group-hover:opacity-100 group-data-[touched=true]:opacity-100"
            style={{ background: `linear-gradient(to bottom, ${sky.top} 0%, ${sky.mid} 60%, ${sky.bottom} 100%)` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bg-primary/85 via-bg-primary/25 to-transparent" />
          <div className="relative z-10 flex flex-col justify-between p-6 md:p-8 w-full text-white">
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] opacity-80">02</span>
            <div>
              <h2 className="font-serif text-4xl md:text-6xl leading-none"><T en="The Blog" es="El Blog" /></h2>
              <p className="mt-3 font-sans text-sm md:text-base opacity-85 max-w-sm">
                <T en="Essays on business, law, technology, and living between two cities." es="Ensayos sobre negocios, derecho, tecnología y vivir entre dos ciudades." />
              </p>
              {latestTitle && (
                <p className="mt-4 font-serif italic text-base md:text-lg opacity-95">
                  <T en={<>Latest — {latestTitle}</>} es={<>Lo último — {latestTitleEs || latestTitle}</>} />
                </p>
              )}
              <span className="mt-5 inline-flex items-center gap-3 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.25em]">
                <T en="Read" es="Leer" />
                <span className="inline-block transition-transform duration-500 group-hover:translate-x-2 group-data-[touched=true]:translate-x-2">→</span>
              </span>
            </div>
          </div>
        </Link>
      </div>

      {/* Pie */}
      <div
        className="gate-rise mt-8 flex flex-wrap items-baseline justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.25em] text-text-dim"
        style={{ animationDelay: "0.5s" }}
      >
        <span>Sevilla · Washington, D.C.</span>
        <Link href="/contact?from=start" className="hover:text-accent transition-colors">
          <T en="Or just say hello →" es="O simplemente, saluda →" />
        </Link>
      </div>
    </section>
  );
}
