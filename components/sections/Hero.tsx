"use client";
import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { T } from "@/lib/i18n";
import LangToggle from "@/components/layout/LangToggle";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { gsap } from "@/lib/gsap";

interface HeroProps {
  startAnimation: boolean;
  instantVisible?: boolean;
}

export default function Hero({ startAnimation, instantVisible = false }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useIsomorphicLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (instantVisible) {
        gsap.set("[data-hero-line]", { yPercent: 0, opacity: 1 });
        gsap.set("[data-hero-glow]", { opacity: 1 });
        gsap.set("[data-hero-photo]", { opacity: 1, x: 0, scale: 1 });
        gsap.set("[data-hero-tag]", { opacity: 1, y: 0 });
        gsap.set("[data-hero-bio]", { opacity: 1, y: 0 });
        gsap.set("[data-hero-scroll]", { opacity: 1, y: 0 });
        return;
      }

      gsap.set("[data-hero-line]", { yPercent: 110 });
      gsap.set("[data-hero-glow]", { opacity: 0 });
      gsap.set("[data-hero-photo]", { opacity: 0, x: 30, scale: 0.96 });
      gsap.set("[data-hero-tag]", { opacity: 0, y: 20 });
      gsap.set("[data-hero-bio]", { opacity: 0, y: 20 });
      gsap.set("[data-hero-scroll]", { opacity: 0, y: 10 });

      if (!startAnimation) return;

      const tl = gsap.timeline({ delay: 0.1 });

      tl.to("[data-hero-line]", {
          yPercent: 0,
          duration: 1.1,
          stagger: 0.14,
          ease: "power4.out",
        })
        .to("[data-hero-glow]", { opacity: 1, duration: 1.8, ease: "power2.out" }, "-=0.8")
        .to("[data-hero-photo]", { opacity: 1, x: 0, scale: 1, duration: 1.4, ease: "power3.out" }, "-=1.6")
        .to("[data-hero-tag]", { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }, "-=0.9")
        .to("[data-hero-bio]", { opacity: 1, y: 0, duration: 0.8 }, "-=0.6")
        .to("[data-hero-scroll]", { opacity: 1, y: 0, duration: 0.6 }, "-=0.4");
    }, sectionRef);

    return () => ctx.revert();
  }, [startAnimation, instantVisible]);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[100svh] lg:h-screen lg:max-h-screen flex flex-col container-x overflow-hidden pt-6 md:pt-8 pb-14 lg:pb-8"
    >
      <div className="relative grid grid-cols-2 items-center pb-4 border-b border-rule shrink-0 z-10">
        <Link href="/" className="hidden md:inline-flex group items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-text-muted hover:text-accent transition-colors duration-500">
          <span className="inline-block transition-transform duration-500 group-hover:-translate-x-1">←</span>
          <span className="group-hover:hidden">A. Pulido Sáez — Portfolio</span>
          <span className="hidden group-hover:inline"><T en="Back to the entrance" es="Volver a la entrada" /></span>
        </Link>
        <Link href="/" className="md:hidden font-mono text-[10px] uppercase tracking-[0.2em] text-text-muted active:text-accent">← <T en="Start" es="Inicio" /></Link>
        <div className="text-right">
          <p className="hidden md:block font-mono text-[11px] uppercase tracking-[0.2em] text-text-muted">
            Washington D.C. · MMXXVI
            <LangToggle className="ml-6 text-text-primary" />
          </p>
          <div className="md:hidden flex justify-end">
            <LangToggle className="text-text-primary" />
          </div>
        </div>
      </div>

      <div className="relative z-10 flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-8 lg:gap-20 items-center pt-4 md:pt-8 lg:pt-8">
        <div className="flex flex-col gap-5 lg:gap-7">
          <h1
            className="flex flex-col font-serif font-normal leading-[0.88]"
            style={{ fontSize: "clamp(3rem, 10.5vw, 9.5rem)" }}
          >
            <div className="overflow-hidden">
              <span className="inline-block" data-hero-line>Antonio</span>
            </div>
            <div className="overflow-hidden">
              <span className="inline-block" data-hero-line>Pulido</span>
            </div>
            <div className="overflow-hidden">
              <span className="inline-block italic text-accent" data-hero-line>
                Sáez.
              </span>
            </div>
          </h1>

          <p
            className="font-serif text-lg md:text-2xl lg:text-3xl text-text-primary max-w-2xl leading-[1.2]"
            data-hero-tag
            style={{ opacity: 0 }}
          >
            <T en="Bridging law, business and technology." es="Uniendo derecho, negocios y tecnología." />
          </p>

          <p
            className="font-sans text-sm md:text-base text-text-muted max-w-md leading-relaxed"
            data-hero-bio
            style={{ opacity: 0 }}
          >
            <T
              en="Technology Consultant at the Inter-American Development Bank and MSc candidate in International Business & AI at The George Washington University. A lawyer by training, focused on how AI is reshaping global business, strategy, and professional services."
              es="Technology Consultant en el Banco Interamericano de Desarrollo y estudiante del MSc en International Business & AI en The George Washington University. Abogado de formación, centrado en cómo la IA está transformando los negocios globales, la estrategia y los servicios profesionales."
            />
          </p>

          {/* Botón "Enter the portfolio" — solo desktop */}
          <Link
            href="/menu"
            prefetch={true}
            className="hidden lg:inline-flex group relative items-center justify-between gap-6 w-full sm:w-fit sm:min-w-[280px] mt-2 px-6 md:px-7 py-4 md:py-5 border border-text-muted hover:border-accent active:border-accent bg-transparent hover:bg-accent active:bg-accent transition-all duration-500 overflow-hidden"
            data-hero-scroll
            style={{ opacity: 0 }}
          >
            <span className="font-mono text-[11px] md:text-[13px] uppercase tracking-[0.25em] text-text-primary group-hover:text-bg-primary group-active:text-bg-primary transition-colors duration-500 relative z-10">
              <T en="Enter the portfolio" es="Entrar al portfolio" />
            </span>
            <span className="font-serif text-xl md:text-2xl text-text-primary group-hover:text-bg-primary group-active:text-bg-primary group-hover:translate-x-1 group-active:translate-x-1 transition-all duration-500 relative z-10">
              →
            </span>
          </Link>

        </div>

        {/* Foto + ficha (móvil y escritorio) */}
        <div
          className="flex relative flex-col gap-5 w-full"
          data-hero-photo
          style={{ opacity: 0 }}
        >
          <div className="relative w-full max-w-[260px] sm:max-w-[340px] lg:max-w-[400px] mx-auto lg:mx-0">
            <div
              data-hero-glow
              className="absolute top-[5%] left-1/2 -translate-x-1/2 w-[75%] aspect-square rounded-full pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle, rgba(235,229,214,0.12) 0%, rgba(168,55,31,0.08) 35%, transparent 70%)",
                filter: "blur(50px)",
                opacity: 0,
              }}
            />
            <div
              className="relative aspect-[3/4] w-full"
              style={{
                WebkitMaskImage:
                  "radial-gradient(ellipse 80% 88% at 50% 42%, #000 55%, rgba(0,0,0,0.85) 72%, transparent 93%)",
                maskImage:
                  "radial-gradient(ellipse 80% 88% at 50% 42%, #000 55%, rgba(0,0,0,0.85) 72%, transparent 93%)",
              }}
            >
              <Image
                src="/images/antonio-hero.png"
                alt="Antonio Pulido Sáez"
                fill
                priority
                sizes="(max-width: 1024px) 70vw, 400px"
                className="object-cover object-top"
                style={{ mixBlendMode: "lighten" }}
              />
            </div>
          </div>

          {/* Pie de foto (solo móvil) */}
          <p className="lg:hidden -mt-1 text-center font-mono text-[10px] uppercase tracking-[0.25em] text-text-dim">
            Washington, D.C. · MMXXVI
          </p>

          {/* Ficha: en móvil, etiqueta encima del valor; en escritorio, en fila */}
          <div className="flex flex-col lg:gap-2 max-w-[400px] mx-auto lg:mx-0 w-full border-t border-rule lg:border-t-0">
            <div className="flex flex-col gap-1 py-3 border-b border-rule lg:flex-row lg:items-baseline lg:gap-3 lg:py-0 lg:pb-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-text-dim lg:w-24 shrink-0"><T en="Path" es="Ruta" /></span>
              <span className="font-sans text-[15px] lg:text-xs text-text-primary">Sevilla · Bologna · Copenhagen · Washington D.C.</span>
            </div>
            <div className="flex flex-col gap-1 py-3 border-b border-rule lg:flex-row lg:items-baseline lg:gap-3 lg:py-0 lg:pb-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-text-dim lg:w-24 shrink-0"><T en="Focus" es="Enfoque" /></span>
              <span className="font-sans text-[15px] lg:text-xs text-text-primary"><T en="International Business · AI Strategy · Technology" es="Negocio internacional · Estrategia de IA · Tecnología" /></span>
            </div>
            <div className="flex flex-col gap-1 py-3 border-b border-rule lg:flex-row lg:items-baseline lg:gap-3 lg:py-0 lg:pb-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-text-dim lg:w-24 shrink-0"><T en="Background" es="Formación" /></span>
              <span className="font-sans text-[15px] lg:text-xs text-text-primary"><T en="LL.B · Spanish Bar · MSc Int'l Business & AI" es="Grado en Derecho · Abogacía (España) · MSc Int'l Business & AI" /></span>
            </div>
            <div className="flex flex-col gap-1 py-3 border-b border-rule lg:border-b-0 lg:flex-row lg:items-baseline lg:gap-3 lg:py-0">
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-text-dim lg:w-24 shrink-0"><T en="Langs" es="Idiomas" /></span>
              <span className="font-sans text-[15px] lg:text-xs text-text-primary">EN · ES</span>
            </div>
          </div>

          {/* Botón "Enter the portfolio" — móvil */}
          <Link
            href="/menu"
            prefetch={true}
            className="lg:hidden group flex items-center justify-between gap-6 w-full mt-2 px-6 py-4 border border-text-muted active:border-accent active:bg-accent transition-all duration-500"
          >
            <span className="font-mono text-[12px] uppercase tracking-[0.25em] text-text-primary group-active:text-bg-primary">
              <T en="Enter the portfolio" es="Entrar al portfolio" />
            </span>
            <span className="font-serif text-xl text-text-primary group-active:text-bg-primary">→</span>
          </Link>
        </div>
      </div>

    </section>
  );
}