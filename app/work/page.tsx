"use client";
import { useRef } from "react";
import BackToIndex from "@/components/layout/BackToIndex";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { gsap } from "@/lib/gsap";
import { T } from "@/lib/i18n";

const experiences = [
  {
    roman: "I",
    year: "2026 — Present",
    yearEs: "2026 — Actualidad",
    role: "Technology Consultant",
    org: "Inter-American Development Bank (IDB)",
    orgEs: "Banco Interamericano de Desarrollo (BID)",
    location: "Washington, D.C.",
    description:
      "Oversee the software platform that a department of 300+ people relies on every day. Run platform administration and support, and work with stakeholders across the department to keep its systems reliable and improving.",
    descriptionEs:
      "Superviso la plataforma de software de la que depende cada día un departamento de más de 300 personas. Me encargo de su administración y soporte, y trabajo con los distintos equipos del departamento para que sus sistemas funcionen bien y sigan mejorando.",
  },
  {
    roman: "II",
    year: "2026",
    role: "Enterprise Strategy & AI Intern",
    roleEs: "Becario de Estrategia Corporativa e IA",
    org: "CRH Americas",
    location: "Atlanta, GA",
    description:
      "Assessed growth opportunities through market sizing, competitive benchmarking and business model analysis. Turned market research and industry trends into strategic recommendations for enterprise growth and AI transformation.",
    descriptionEs:
      "Analicé oportunidades de crecimiento mediante dimensionamiento de mercado, benchmarking competitivo y análisis de modelos de negocio. Convertí estudios de mercado y tendencias del sector en recomendaciones estratégicas para el crecimiento de la compañía y su transformación con IA.",
  },
  {
    roman: "III",
    year: "2025",
    role: "Government Relations & Data Research",
    roleEs: "Relaciones Institucionales e Investigación de Datos",
    org: "NVA Hispanic Chamber of Commerce",
    orgEs: "Cámara de Comercio Hispana del Norte de Virginia",
    location: "Tysons Corner, VA",
    description:
      "Led a project connecting 20+ Washington, D.C. embassies with the chamber to open international business opportunities. Directed policy strategy and advocacy for 15+ clients, including Amazon, the Virginia Secretary of Commerce and the Maryland government.",
    descriptionEs:
      "Dirigí un proyecto que conectó a más de 20 embajadas en Washington, D.C. con la Cámara para abrir oportunidades de negocio internacional. Coordiné la estrategia de políticas públicas y advocacy de más de 15 clientes, entre ellos Amazon, la Secretaría de Comercio de Virginia y el gobierno de Maryland.",
  },
  {
    roman: "IV",
    year: "2024",
    role: "International Business Development Associate",
    roleEs: "Asociado de Desarrollo de Negocio Internacional",
    org: "Advanced Leadership Foundation",
    location: "Washington, D.C.",
    description:
      "Worked alongside Emmy-winning director Mario Ramos in meetings with policymakers and business leaders. Negotiated partnership agreements across Latin America and Europe, securing two cross-border collaborations.",
    descriptionEs:
      "Trabajé junto al director ganador de varios Emmy Mario Ramos en reuniones con responsables políticos y líderes empresariales. Negocié acuerdos de colaboración en Latinoamérica y Europa, y cerré dos alianzas internacionales.",
  },
  {
    roman: "V",
    year: "2024",
    role: "Junior Associate",
    roleEs: "Abogado Junior",
    org: "BBC Law Firm",
    location: "Sevilla, Spain",
    description:
      "Advised €30M+ companies on commercial law. Supported investment evaluations for companies managing €15M+ budgets, and drafted incorporation deeds, shareholder agreements and business contracts.",
    descriptionEs:
      "Asesoré en derecho mercantil a empresas de más de 30 M€. Participé en la evaluación de inversiones de compañías con presupuestos de más de 15 M€ y redacté escrituras de constitución, pactos de socios y contratos mercantiles.",
  },
];

export default function WorkPage() {
  const pageRef = useRef<HTMLElement>(null);

  useIsomorphicLayoutEffect(() => {
    if (!pageRef.current) return;
    const ctx = gsap.context(() => {
      gsap.set("[data-work-el]", { opacity: 0, y: 30 });
      gsap.to("[data-work-el]", {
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
          data-work-el
        >
          <p className="font-mono text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-text-muted">
            02 — <T en="Work" es="Trayectoria" />
          </p>
          <p className="font-mono text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-text-muted text-right">
            <T en="Selected experiences" es="Experiencia seleccionada" />
          </p>
        </div>

        <h1
          className="font-serif text-display-sm md:text-display-md leading-[0.95] max-w-5xl mb-12 md:mb-24"
          data-work-el
        >
          <T
            en={<>Law, then business. Now, <span className="italic text-accent">AI</span>.</>}
            es={<>Primero el derecho, luego los negocios. Ahora, la <span className="text-accent">IA</span>.</>}
          />
        </h1>

        <div className="flex flex-col" data-work-el>
          {experiences.map((exp) => (
            <div
              key={exp.roman}
              className="group grid grid-cols-[auto_1fr] md:grid-cols-[auto_1fr_auto] gap-x-4 md:gap-x-12 gap-y-3 items-baseline py-6 md:py-10 border-t border-rule transition-colors duration-500 lg:hover:bg-bg-secondary cursor-default lg:px-2 lg:-mx-2"
            >
              <span className="font-serif italic text-[clamp(1.5rem,5vw,4rem)] text-text-dim leading-none lg:group-hover:text-accent transition-colors duration-500 min-w-[1.5rem] md:min-w-[2rem] row-span-2 md:row-span-1">
                {exp.roman}
              </span>

              <div className="flex flex-col gap-2">
                <h3 className="font-serif text-lg md:text-3xl lg:text-4xl leading-tight text-text-primary">
                  <T en={exp.role} es={exp.roleEs ?? exp.role} />
                </h3>
                <p className="font-sans text-xs md:text-base text-text-muted">
                  <T en={exp.org} es={exp.orgEs ?? exp.org} /> — <T en={exp.location} es={exp.location.replace("Spain", "España")} />
                </p>
                {/* Móvil: descripción SIEMPRE visible. Desktop: solo al hover */}
                <p className="font-sans text-xs md:text-sm text-text-muted max-w-2xl mt-2 lg:opacity-0 lg:max-h-0 lg:overflow-hidden lg:group-hover:opacity-100 lg:group-hover:max-h-40 lg:group-hover:mt-4 lg:transition-all lg:duration-500 lg:ease-out">
                  <T en={exp.description} es={exp.descriptionEs ?? exp.description} />
                </p>
                {/* Móvil: año visible dentro del bloque */}
                <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-text-muted mt-2 md:hidden">
                  <T en={exp.year} es={exp.yearEs ?? exp.year} />
                </p>
              </div>

              {/* Año visible solo en desktop */}
              <span className="hidden md:inline font-mono text-sm uppercase tracking-[0.15em] text-text-muted text-right whitespace-nowrap">
                <T en={exp.year} es={exp.yearEs ?? exp.year} />
              </span>
            </div>
          ))}
          <div className="border-t border-rule" />
        </div>
      </main>
    </>
  );
}