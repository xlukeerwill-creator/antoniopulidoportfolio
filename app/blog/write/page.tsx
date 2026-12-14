import type { Metadata } from "next";
import BlogHeader from "@/components/blog/BlogHeader";
import PitchForm from "@/components/blog/PitchForm";
import { BLOG } from "@/components/blog/config";
import { T } from "@/lib/i18n";

export const metadata: Metadata = {
  title: `Write with us — ${BLOG.name}`,
  description: "The In-Between is open to new voices. Pitch an essay on business, law, technology or living between places.",
  alternates: { canonical: `${BLOG.siteUrl}/blog/write` },
  openGraph: {
    title: `Write with us — ${BLOG.name}`,
    description: "The In-Between is open to new voices. Pitch an essay in a few lines.",
    url: `${BLOG.siteUrl}/blog/write`,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: BLOG.name }],
  },
};

// "Write with us" / "Escribe con nosotros": invitación a proponer un ensayo
export default function WritePage() {
  return (
    <>
      <BlogHeader />
      <main className="container-x">
        <header className="essay-head write-head">
          <p className="blog-rise essay-kicker">
            <T en="Write with us" es="Escribe con nosotros" />
          </p>
          <h1 className="blog-rise essay-title write-title" style={{ animationDelay: "0.06s" }}>
            <T en="Join the conversation." es="Únete a la conversación." />
          </h1>
          <p className="blog-rise essay-deck write-deck" style={{ animationDelay: "0.12s" }}>
            <T
              en="A community of people thinking about business, law and technology, and about living between places. Have an idea for an essay? Tell me in a few lines. I read every one."
              es="Una comunidad de personas que piensan sobre negocios, derecho y tecnología, y sobre vivir entre lugares. ¿Tienes una idea para un ensayo? Cuéntamela en pocas líneas. Las leo todas."
            />
          </p>
        </header>

        <section className="blog-rise write-box" style={{ animationDelay: "0.18s" }}>
          <PitchForm />
        </section>

        <p className="write-note">
          <T
            en="If we go ahead, we'll shape the essay together and publish it under your name, with your own author page."
            es="Si seguimos adelante, daremos forma al ensayo juntos y lo publicaremos con tu nombre y tu propia página de autor."
          />
        </p>
      </main>
    </>
  );
}
