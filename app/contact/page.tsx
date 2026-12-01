"use client";
import { useRef } from "react";
import BackToIndex from "@/components/layout/BackToIndex";
import Marquee from "@/components/ui/Marquee";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { gsap } from "@/lib/gsap";
import { T } from "@/lib/i18n";

export default function ContactPage() {
  const pageRef = useRef<HTMLElement>(null);

  useIsomorphicLayoutEffect(() => {
  if (!pageRef.current) return;
  const ctx = gsap.context(() => {
    gsap.set("[data-contact-el]", { opacity: 0, y: 30 });
    gsap.to("[data-contact-el]", {
      opacity: 1,
      y: 0,
      duration: 0.8,
      stagger: 0.1,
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
        className="min-h-screen bg-bg-primary text-text-primary container-x pt-20 md:pt-24 pb-10 overflow-hidden flex flex-col"
      >
        <div
          className="grid grid-cols-2 items-baseline pb-4 border-b border-rule mb-16 md:mb-24"
          data-contact-el
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-text-muted">
            04 — <T en="Contact" es="Contacto" />
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-text-muted text-right">
            <T en="Open to conversations" es="Abierto a conversar" />
          </p>
        </div>

        <div className="relative -mx-6 md:-mx-10 lg:-mx-16 mb-16 md:mb-24" data-contact-el>
          <Marquee speed={80} className="font-serif italic text-[clamp(4rem,12vw,12rem)] leading-[0.9] text-text-primary">
            <div className="flex gap-16 items-center pr-16">
              <span><T en="Let's talk." es="Hablemos." /></span>
              <span className="text-accent">—</span>
              <span className="not-italic"><T en="Let's build." es="Construyamos." /></span>
              <span className="text-accent">—</span>
              <span><T en="Let's talk." es="Hablemos." /></span>
              <span className="text-accent">—</span>
              <span className="not-italic"><T en="Let's build." es="Construyamos." /></span>
              <span className="text-accent">—</span>
            </div>
          </Marquee>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-12 lg:gap-24 items-end mb-auto">
          <div className="flex flex-col gap-6" data-contact-el>
            <h1 className="font-mono text-[11px] uppercase tracking-[0.25em] text-text-muted">
              <T en="Drop me a line" es="Escríbeme" />
            </h1>
            <a
              href="mailto:antonio.pulidosaez@gwu.edu"
              className="font-serif text-[clamp(1.75rem,5vw,4rem)] leading-[1] text-text-primary hover:text-accent transition-colors duration-500 break-all"
            >
              antonio.pulidosaez<span className="italic">@gwu.edu</span>
            </a>
            <p className="font-sans text-text-muted max-w-md text-base md:text-lg mt-4">
              <T
                en="Always open to conversations about international business, AI, emerging tech — or a good coffee in D.C."
                es="Siempre abierto a charlar sobre negocio internacional, IA y tecnología emergente… o a tomar un buen café en D.C."
              />
            </p>
          </div>

          <div className="flex flex-col gap-4" data-contact-el>
            <div className="flex items-center justify-between pb-3 border-b border-rule">
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-text-dim">
                LinkedIn
              </span>
              <a
                href="https://linkedin.com/in/antoniopulidosaez/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-sans text-sm text-text-primary hover:text-accent transition-colors"
              >
                antoniopulidosaez ↗
              </a>
            </div>
            <div className="flex items-center justify-between pb-3 border-b border-rule">
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-text-dim">
                <T en="Based in" es="Desde" />
              </span>
              <span className="font-sans text-sm text-text-primary">
                <T en="Sevilla and Washington, D.C." es="Sevilla y Washington, D.C." />
              </span>
            </div>
          </div>
        </div>

        <footer
          className="grid grid-cols-2 items-baseline pt-8 border-t border-rule mt-auto"
          data-contact-el
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-text-dim">
            © MMXXVI — A. Pulido Sáez
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-text-dim text-right">
            <T en="Designed & built with care" es="Diseñada y construida con cariño" />
          </p>
        </footer>
      </main>
    </>
  );
}
