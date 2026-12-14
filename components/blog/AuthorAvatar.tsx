import Image from "next/image";
import type { Author } from "@/lib/authors";

// Foto redonda del autor, encuadrada en la cara
export default function AuthorAvatar({ author, size = 44, priority = false }: { author: Author; size?: number; priority?: boolean }) {
  return (
    <span
      className="avatar relative inline-block shrink-0 overflow-hidden rounded-full"
      // Un tono más oscuro que el papel y que las tarjetas, para que el círculo se vea en ambos
      style={{ width: size, height: size, background: "color-mix(in srgb, var(--color-text-primary) 9%, var(--color-bg-primary))" }}
    >
      <Image
        src={author.photo}
        alt=""
        fill
        priority={priority}
        sizes={`${size * 2}px`}
        className="avatar-img object-cover"
        style={{
          objectPosition: author.photoPosition ?? "50% 15%",
          transform: "scale(1.7)",
          transformOrigin: "50% 12%",
        }}
      />
    </span>
  );
}
