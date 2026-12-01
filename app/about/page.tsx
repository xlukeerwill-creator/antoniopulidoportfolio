"use client";
import { useRef } from "react";
import Image from "next/image";
import BackToIndex from "@/components/layout/BackToIndex";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { gsap } from "@/lib/gsap";
import { T } from "@/lib/i18n";

export default function AboutPage() {
  const pageRef = useRef<HTMLElement>(null);

  useIsomorphicLayoutEffect(() => {
    if (!pageRef.current) return;
    const ctx = gsap.context(() => {
      gsap.set("[data-about-el]", { opacity: 0, y: 30 });
      gsap.to("[data-about-el]", {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out",
      });
    }, pageRef);
    return () => ctx.revert();
  }, []);

  return (
    <>
      <BackToIndex />
      <main
        ref={pageRef}
        className="min-h-screen bg-bg-primary text-text-primary container-x pt-20 md:pt-24 pb-20"
      >
        <div
          className="grid grid-cols-2 items-baseline pb-4 border-b border-rule mb-12 md:mb-24"
          data-about-el
        >
          <p className="font-mono text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-text-muted">
            01 — <T en="About" es="Sobre mí" />
          </p>
          <p className="font-mono text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-text-muted text-right">
            <T en="The person behind the work" es="La persona detrás del trabajo" />
          </p>
        </div>

        <h1
          className="font-serif text-display-sm md:text-display-md leading-[0.95] max-w-5xl mb-12 md:mb-24"
          data-about-el
        >
          <T
            en={<>A <span className="italic text-accent">bridge</span> between worlds.</>}
            es={<>Un <span className="italic text-accent">puente</span> entre mundos.</>}
          />
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-10 lg:gap-24 items-start mb-16 md:mb-32">
          <div
            className="space-y-5 font-sans text-text-muted max-w-md leading-relaxed text-base md:text-lg"
            data-about-el
          >
            <p>
              <T
                en="Trained as a lawyer in Sevilla and bar-certified in Spain, I now work as a Technology Consultant at the Inter-American Development Bank while completing an MSc in International Business and AI at The George Washington University. My path has never followed a single discipline."
                es="Me formé como abogado en Sevilla y obtuve la habilitación para ejercer en España. Hoy trabajo como Technology Consultant en el Banco Interamericano de Desarrollo mientras termino un MSc en International Business and AI en The George Washington University. Mi camino nunca ha seguido una sola disciplina."
              />
            </p>
            <p>
              <T
                en="I'm drawn to the intersections: where legal thinking meets business strategy, where cross-cultural awareness meets emerging technology, where the precision of the courtroom meets the creativity of startups."
                es="Me atraen los cruces: donde el pensamiento jurídico se encuentra con la estrategia de negocio, donde la sensibilidad intercultural se encuentra con la tecnología emergente, donde la precisión de un tribunal se encuentra con la creatividad de una startup."
              />
            </p>
            <p>
              <T
                en="Today, AI is no longer just a curiosity for me — it's the work. From building a generative AI assistant for a social enterprise in Copenhagen to enterprise AI strategy at CRH and technology at the IDB, I'm learning how these tools reshape organizations from the inside."
                es="Hoy la IA ya no es solo una curiosidad para mí: es mi trabajo. Desde crear un asistente de IA generativa para una empresa social en Copenhague hasta la estrategia de IA corporativa en CRH y la tecnología en el BID, estoy aprendiendo cómo estas herramientas transforman las organizaciones desde dentro."
              />
            </p>
          </div>

          <div className="lg:sticky lg:top-24" data-about-el>
            <blockquote className="font-serif text-[clamp(1.5rem,3.5vw,2.75rem)] leading-[1.15] text-text-primary">
              <span className="text-accent font-serif italic">&ldquo;</span>
              <T
                en={<>I grew up studying the rules. Now I&apos;m studying how <span className="italic">technology</span> is rewriting them.</>}
                es={<>Crecí estudiando las reglas. Ahora estudio cómo la <span className="italic">tecnología</span> las está reescribiendo.</>}
              />
              <span className="text-accent font-serif italic">&rdquo;</span>
            </blockquote>
            <div className="flex items-center gap-4 mt-6">
              <div className="w-8 h-px bg-text-muted" />
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-text-dim">
                <T en="Personal note, 2026" es="Nota personal, 2026" />
              </span>
            </div>
          </div>
        </div>

        <div
          className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-24 pt-10 border-t border-rule"
          data-about-el
        >
          <div className="flex flex-col gap-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-text-dim mb-2"><T en="Education" es="Formación" /></p>
            <div className="flex items-baseline gap-4 pb-2 border-b border-rule">
              <span className="font-mono text-xs text-text-muted w-16 md:w-20 shrink-0">2026</span>
              <span className="font-sans text-sm text-text-primary">MSc International Business &amp; AI — The George Washington University</span>
            </div>
            <div className="flex items-baseline gap-4 pb-2 border-b border-rule">
              <span className="font-mono text-xs text-text-muted w-16 md:w-20 shrink-0">2026</span>
              <span className="font-sans text-sm text-text-primary">Social Entrepreneurship &amp; Generative AI — Copenhagen Business School</span>
            </div>
            <div className="flex items-baseline gap-4 pb-2 border-b border-rule">
              <span className="font-mono text-xs text-text-muted w-16 md:w-20 shrink-0">2025</span>
              <span className="font-sans text-sm text-text-primary"><T en="Spanish Bar Exam — University of Nebrija, Madrid" es="Examen de acceso a la Abogacía — Universidad Nebrija, Madrid" /></span>
            </div>
            <div className="flex items-baseline gap-4 pb-2 border-b border-rule">
              <span className="font-mono text-xs text-text-muted w-16 md:w-20 shrink-0">2024</span>
              <span className="font-sans text-sm text-text-primary"><T en="LL.B Law — University of Sevilla" es="Grado en Derecho — Universidad de Sevilla" /></span>
            </div>
            <div className="flex items-baseline gap-4">
              <span className="font-mono text-xs text-text-muted w-16 md:w-20 shrink-0">2023</span>
              <span className="font-sans text-sm text-text-primary"><T en="Study abroad — Università di Bologna" es="Erasmus — Università di Bologna" /></span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-text-dim mb-2"><T en="Elsewhere" es="Además" /></p>
            <div className="flex items-baseline gap-4 pb-2 border-b border-rule">
              <span className="font-mono text-xs text-text-muted w-20 md:w-24 shrink-0"><T en="Leadership" es="Liderazgo" /></span>
              <span className="font-sans text-sm text-text-primary"><T en="President, MSIB Master's Club — GW School of Business" es="Presidente, MSIB Master's Club — GW School of Business" /></span>
            </div>
            <div className="flex items-baseline gap-4 pb-2 border-b border-rule">
              <span className="font-mono text-xs text-text-muted w-20 md:w-24 shrink-0"><T en="Community" es="Comunidad" /></span>
              <span className="font-sans text-sm text-text-primary">Hispanic Bar Association D.C.</span>
            </div>
            <div className="flex items-baseline gap-4 pb-2 border-b border-rule">
              <span className="font-mono text-xs text-text-muted w-20 md:w-24 shrink-0"><T en="Networks" es="Redes" /></span>
              <span className="font-sans text-sm text-text-primary">Young Professional Network, Hispanic Chamber D.C</span>
            </div>
            <div className="flex items-baseline gap-4">
              <span className="font-mono text-xs text-text-muted w-20 md:w-24 shrink-0"><T en="Writing" es="Escritura" /></span>
              <span className="font-sans text-sm text-text-primary"><T en="Essays at antoniopulidosaez.com/blog" es="Ensayos en antoniopulidosaez.com/blog" /></span>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
