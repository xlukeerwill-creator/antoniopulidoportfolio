"use client";
import { useState } from "react";
import { T } from "@/lib/i18n";
export default function ShareButtons({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);
  const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="flex items-center gap-3 flex-wrap">
      
      <a
        href={linkedinUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="font-mono text-[11px] uppercase tracking-[0.25em] text-text-primary hover:text-accent transition-colors"
      >
        LinkedIn
      </a>

      <a
        href={twitterUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="font-mono text-[11px] uppercase tracking-[0.25em] text-text-primary hover:text-accent transition-colors"
      >
        X / Twitter
      </a>

      <button
        onClick={copyLink}
        className="font-mono text-[11px] uppercase tracking-[0.25em] text-text-primary hover:text-accent transition-colors"
      >
        {copied ? <T en="Copied ✓" es="Copiado ✓" /> : <T en="Copy Link" es="Copiar enlace" />}
      </button>

    </div>
  );
}