import { createHmac, timingSafeEqual } from "crypto";

/*
  Newsletter: utilidades del servidor.
  Variables de entorno necesarias:
    RESEND_API_KEY      clave de Resend
    NEWSLETTER_FROM     remitente, p. ej. "Antonio Pulido Sáez <hello@antoniopulidosaez.com>"
    NEWSLETTER_REPLY_TO tu email personal: las respuestas de los lectores llegan ahí
    UNSUBSCRIBE_SECRET  texto secreto largo para firmar los enlaces de baja
*/

export const SITE_URL = "https://antoniopulidosaez.com";

export function newsletterConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.NEWSLETTER_FROM && process.env.UNSUBSCRIBE_SECRET);
}

// Firma del enlace de baja: nadie puede dar de baja a otra persona sin ella
export function unsubscribeToken(email: string) {
  return createHmac("sha256", process.env.UNSUBSCRIBE_SECRET || "")
    .update(email.trim().toLowerCase())
    .digest("base64url");
}

export function validUnsubscribeToken(email: string, token: string) {
  const expected = Buffer.from(unsubscribeToken(email));
  const given = Buffer.from(token || "");
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function unsubscribeUrl(email: string) {
  const e = encodeURIComponent(email.trim().toLowerCase());
  return `${SITE_URL}/api/unsubscribe?email=${e}&token=${unsubscribeToken(email)}`;
}

export async function sendEmail(opts: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  unsubscribe?: boolean; // false en los avisos para ti (no son newsletter)
}) {
  const withUnsub = opts.unsubscribe !== false;
  const replyTo = opts.replyTo || process.env.NEWSLETTER_REPLY_TO;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.NEWSLETTER_FROM,
      to: [opts.to],
      ...(replyTo ? { reply_to: replyTo } : {}),
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
      ...(withUnsub
        ? {
            headers: {
              "List-Unsubscribe": `<${unsubscribeUrl(opts.to)}>`,
              "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
            },
          }
        : {}),
    }),
  });
  if (!res.ok) console.error("Resend", res.status, await res.text().catch(() => ""));
  return res.ok;
}

// Firma genérica para enlaces de un solo uso (p. ej. aprobar un comentario desde el email)
export function signLink(value: string) {
  return createHmac("sha256", process.env.UNSUBSCRIBE_SECRET || "").update(`link:${value}`).digest("base64url");
}
export function validSignedLink(value: string, token: string) {
  const expected = Buffer.from(signLink(value));
  const given = Buffer.from(token || "");
  return expected.length === given.length && timingSafeEqual(expected, given);
}

// ---------- Plantillas ----------

export const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Marco común de los emails: fondo papel, tipografía serif, botón burdeos
export function emailLayout(o: { lang: "en" | "es"; preheader: string; body: string; to: string }) {
  const unsub = unsubscribeUrl(o.to);
  const footer =
    o.lang === "es"
      ? `Recibes este correo porque te suscribiste en antoniopulidosaez.com. <a href="${unsub}" style="color:#7a7266;">Cancelar la suscripción</a>`
      : `You're receiving this because you subscribed at antoniopulidosaez.com. <a href="${unsub}" style="color:#7a7266;">Unsubscribe</a>`;
  return `<!doctype html>
<html lang="${o.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f0e6;">
<div style="display:none;max-height:0;overflow:hidden;">${esc(o.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f0e6;">
<tr><td align="center" style="padding:40px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
<tr><td style="padding-bottom:28px;border-bottom:1px solid rgba(27,24,21,0.12);font-family:Georgia,'Times New Roman',serif;font-size:26px;color:#1b1815;">
A<span style="color:#a8371f;">.</span>
<span style="font-family:'Courier New',monospace;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#7a7266;padding-left:12px;">The In-Between</span>
</td></tr>
<tr><td style="padding:32px 0;font-family:Georgia,'Times New Roman',serif;color:#1b1815;">${o.body}</td></tr>
<tr><td style="padding-top:24px;border-top:1px solid rgba(27,24,21,0.12);font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#7a7266;">
Antonio Pulido Sáez · Sevilla &amp; Washington, D.C.<br>${footer}
</td></tr>
</table></td></tr></table></body></html>`;
}

export function button(href: string, label: string) {
  return `<a href="${href}" style="display:inline-block;background:#a8371f;color:#f4f0e6;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:15px;padding:14px 26px;border-radius:10px;">${esc(label)} &rarr;</a>`;
}

export function welcomeEmail(to: string, lang: "en" | "es") {
  const es = lang === "es";
  const p = (t: string) => `<p style="font-size:18px;line-height:1.65;color:#3d3832;margin:0 0 18px;">${t}</p>`;
  const subject = es ? "Ya formas parte de The In-Between" : "Welcome to The In-Between";
  const paras = es
    ? [
        "Esto empezó como un sitio donde pensar en voz alta. Me gustaría que fuera algo más: un rincón donde quienes sienten curiosidad por los negocios, la IA, el derecho y la tecnología puedan encontrarse y conversar.",
        "Por eso no quiero que sea una newsletter en la que solo escribo yo. Si algún ensayo te despierta una idea, respóndeme a cualquier correo: los leo todos. Si estás investigando algo, o hay una pregunta que no te quitas de la cabeza, cuéntamela. Me encantaría que algunos de los próximos ensayos los investiguemos y escribamos juntos.",
        "Cada vez que publique algo nuevo, te llegará a tu correo. Nada más: sin spam.",
      ]
    : [
        "This started as a place for me to think out loud. I'd like it to become something more: a small corner where people curious about business, AI, law and technology can actually talk to each other.",
        "So this isn't a one-way newsletter. If an essay sparks a thought, reply to any of my emails — I read every one. If you're researching something, or have a question you can't stop thinking about, tell me. Some of the best essays here will be the ones we research and write together.",
        "Whenever something new is out, it'll land in your inbox. Nothing else, no spam.",
      ];
  const body = `<h1 style="font-weight:normal;font-size:34px;line-height:1.1;margin:0 0 24px;">${
    es ? "Qué bien tenerte<br>por aquí." : "Welcome —<br>I'm glad you're here."
  }</h1>
${paras.map(p).join("\n")}
<div style="margin:30px 0 0;">${button(`${SITE_URL}/blog${es ? "?lang=es" : ""}`, es ? "Leer los ensayos" : "Read the essays")}</div>
<p style="font-size:18px;line-height:1.6;color:#1b1815;margin:34px 0 0;">${es ? "Hablamos pronto," : "Talk soon,"}<br><span style="font-style:italic;">— Antonio</span></p>`;
  const text = `${es ? "Qué bien tenerte por aquí." : "Welcome — I'm glad you're here."}\n\n${paras.join("\n\n")}\n\n${
    es ? "Leer los ensayos" : "Read the essays"
  }: ${SITE_URL}/blog\n\n${es ? "Hablamos pronto," : "Talk soon,"}\n— Antonio\n\n${es ? "Cancelar la suscripción" : "Unsubscribe"}: ${unsubscribeUrl(to)}`;
  return {
    subject,
    text,
    html: emailLayout({
      lang,
      to,
      preheader: es ? "Un rincón para pensar juntos sobre negocios, IA y tecnología. Respóndeme cuando quieras." : "A small corner to think together about business, AI and technology.",
      body,
    }),
  };
}

// Aviso para ti cuando alguien comenta, con botones para aprobar o borrar
export function commentNotice(c: { id: number; slug: string; title: string; name: string; email: string | null; body: string }) {
  const essay = `${SITE_URL}/blog/${c.slug}`;
  const link = (action: "approve" | "delete") =>
    `${SITE_URL}/api/comments/moderate?id=${c.id}&action=${action}&token=${signLink(`${c.id}:${action}`)}`;
  const quote = esc(c.body).replace(/\n/g, "<br>");
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f0e6;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f0e6;"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;font-family:Georgia,'Times New Roman',serif;color:#1b1815;">
<tr><td style="padding-bottom:20px;border-bottom:1px solid rgba(27,24,21,0.12);font-size:24px;">A<span style="color:#a8371f;">.</span>
<span style="font-family:'Courier New',monospace;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#7a7266;padding-left:12px;">Nuevo comentario</span></td></tr>
<tr><td style="padding:28px 0 8px;">
<p style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#5c554b;margin:0 0 6px;">En <a href="${essay}" style="color:#a8371f;">${esc(c.title)}</a></p>
<p style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#5c554b;margin:0 0 20px;"><strong style="color:#1b1815;">${esc(c.name)}</strong>${c.email ? ` · ${esc(c.email)}` : ""}</p>
<div style="border-left:3px solid #a8371f;padding:4px 0 4px 18px;font-size:19px;line-height:1.55;margin:0 0 28px;">${quote}</div>
<a href="${link("approve")}" style="display:inline-block;background:#a8371f;color:#f4f0e6;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:15px;padding:13px 24px;border-radius:10px;margin:0 8px 8px 0;">Aprobar y publicar</a>
<a href="${link("delete")}" style="display:inline-block;background:transparent;color:#5c554b;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:15px;padding:12px 22px;border-radius:10px;border:1px solid rgba(27,24,21,0.24);margin:0 0 8px;">Borrar</a>
<p style="font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#7a7266;margin:22px 0 0;">${
    c.email ? "Si respondes a este email, tu respuesta le llega directamente a quien ha comentado." : "No ha dejado email, así que solo puedes contestarle en el propio blog."
  }</p>
</td></tr></table></td></tr></table></body></html>`;
  const text = `Nuevo comentario en «${c.title}» (${essay})\n\n${c.name}${c.email ? ` <${c.email}>` : ""}:\n${c.body}\n\nAprobar: ${link("approve")}\nBorrar: ${link("delete")}`;
  return { subject: `Nuevo comentario de ${c.name} en «${c.title}»`, html, text };
}

// Aviso para ti cuando alguien propone un ensayo desde /blog/write
export const PITCH_TOPICS = {
  business: "Negocios",
  law: "Derecho",
  ai: "IA",
  technology: "Tecnología",
  other: "Otro",
} as const;
export type PitchTopic = keyof typeof PITCH_TOPICS;

export function pitchNotice(p: {
  name: string;
  email: string;
  topics: PitchTopic[];
  idea: string;
  subscribe: boolean;
  lang: "en" | "es";
}) {
  const topics = p.topics.length ? p.topics.map((t) => PITCH_TOPICS[t]).join(" · ") : "Sin tema marcado";
  const quote = esc(p.idea).replace(/\n/g, "<br>");
  const extra = [
    p.subscribe ? "Se ha suscrito a la newsletter." : "No se ha suscrito a la newsletter.",
    `Escribió en ${p.lang === "es" ? "español" : "inglés"}.`,
  ].join(" ");
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#ffffff;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;font-family:Georgia,'Times New Roman',serif;color:#111111;">
<tr><td style="padding-bottom:20px;border-bottom:1px solid rgba(0,0,0,0.12);font-size:24px;">A<span style="color:#a8371f;">.</span>
<span style="font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#6b6b6b;padding-left:12px;">Nueva propuesta de ensayo</span></td></tr>
<tr><td style="padding:28px 0 8px;">
<p style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#444;margin:0 0 6px;"><strong style="color:#111;">${esc(p.name)}</strong> · <a href="mailto:${esc(p.email)}" style="color:#a8371f;">${esc(p.email)}</a></p>
<p style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#6b6b6b;margin:0 0 20px;text-transform:uppercase;letter-spacing:1px;">${esc(topics)}</p>
<div style="border-left:3px solid #a8371f;padding:4px 0 4px 18px;font-size:19px;line-height:1.55;margin:0 0 24px;">${quote}</div>
<p style="font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#6b6b6b;margin:0;">${extra} Si respondes a este email, tu respuesta le llega directamente.</p>
</td></tr></table></td></tr></table></body></html>`;
  const text = `Nueva propuesta de ensayo\n\n${p.name} <${p.email}>\nTemas: ${topics}\n\n${p.idea}\n\n${extra}`;
  return { subject: `Propuesta de ensayo de ${p.name}`, html, text };
}
