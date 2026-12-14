"use client";
import { useState } from "react";
import { T } from "@/lib/i18n";

// Compartir un ensayo: LinkedIn, X y copiar enlace
export default function EssayShare({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);
  const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="essay-share">
      <span className="text-text-dim">
        <T en="Share" es="Compartir" />
      </span>
      <a href={linkedinUrl} target="_blank" rel="noopener noreferrer">
        LinkedIn
      </a>
      <a href={xUrl} target="_blank" rel="noopener noreferrer">
        X
      </a>
      <button type="button" onClick={copyLink} aria-live="polite">
        {copied ? <T en="Link copied" es="Enlace copiado" /> : <T en="Copy link" es="Copiar enlace" />}
      </button>
    </div>
  );
}
