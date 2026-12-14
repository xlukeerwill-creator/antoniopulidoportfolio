import Link from "next/link";
import { T } from "@/lib/i18n";

/*
  Caja gris "Write with us": invita a otras personas a proponer un ensayo.
  Lleva a la página /blog/write, con su formulario.
*/
export default function WriteWithUs() {
  return (
    <section id="write" className="box scroll-mt-28" aria-labelledby="write-title" data-reveal>
      <h2 id="write-title" className="box-title">
        <T en="Write with us" es="Escribe con nosotros" />
      </h2>
      <p className="box-text">
        <T
          en="The In-Between is open to new voices. Have an essay on business, law, technology or living between places? Tell me about it."
          es="The In-Between está abierto a nuevas voces. ¿Tienes un ensayo sobre negocios, derecho, tecnología o vivir entre lugares? Cuéntamelo."
        />
      </p>
      <Link href="/blog/write" className="box-button">
        <T en="Pitch an essay" es="Propón un ensayo" />
      </Link>
    </section>
  );
}
