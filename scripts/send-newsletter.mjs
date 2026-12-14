/*
  Envía un ensayo a todos los suscriptores, en su idioma.

  Uso (desde la carpeta del proyecto):
    npm run newsletter -- <slug> --dry     → solo muestra a quién se enviaría
    npm run newsletter -- <slug> --test    → te lo envía solo a ti (NEWSLETTER_TEST_TO)
    npm run newsletter -- <slug>           → lo envía a todos (una sola vez por ensayo)

  Lee las claves de .env.local (ese archivo nunca se sube a GitHub).
*/
import fs from "fs";
import path from "path";
import { createHmac } from "crypto";
import matter from "gray-matter";

const SITE = "https://antoniopulidosaez.com";
const env = process.env;
const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith("--"));
const DRY = args.includes("--dry");
const TEST = args.includes("--test");
const FORCE = args.includes("--force");

function fail(msg) {
  console.error(`\n✗ ${msg}\n`);
  process.exit(1);
}

if (!slug) fail("Falta el nombre del ensayo. Ejemplo: npm run newsletter -- two-operating-systems --test");
for (const k of ["SUPABASE_URL", "SUPABASE_SECRET_KEY", "RESEND_API_KEY", "NEWSLETTER_FROM", "UNSUBSCRIBE_SECRET"]) {
  if (!env[k]) fail(`Falta ${k} en .env.local`);
}
if (TEST && !env.NEWSLETTER_TEST_TO) fail("Falta NEWSLETTER_TEST_TO en .env.local (tu email para las pruebas)");

// ---------- Ensayo ----------
const dir = path.join(process.cwd(), "content/thoughts");
const toSlug = (f) => f.replace(/\.md$/, "").replace(/^\d{4}-\d{2}-\d{2}-/, "");
function readEssay(folder) {
  if (!fs.existsSync(folder)) return null;
  const file = fs.readdirSync(folder).find((f) => f.endsWith(".md") && toSlug(f) === slug);
  return file ? matter(fs.readFileSync(path.join(folder, file), "utf8")).data : null;
}
const en = readEssay(dir);
if (!en) fail(`No encuentro el ensayo "${slug}" en content/thoughts`);
if (en.draft === true && !TEST) fail(`"${slug}" es un borrador (draft: true). Solo se puede enviar con --test.`);
const es = readEssay(path.join(dir, "es")) || en;

// ---------- Supabase ----------
async function db(p, init = {}) {
  const key = env.SUPABASE_SECRET_KEY;
  const headers = { apikey: key, "Content-Type": "application/json", ...(init.headers || {}) };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  return fetch(`${env.SUPABASE_URL}/rest/v1/${p}`, { ...init, headers });
}

// ---------- Email ----------
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const token = (email) => createHmac("sha256", env.UNSUBSCRIBE_SECRET).update(email.trim().toLowerCase()).digest("base64url");
const unsubUrl = (email) => `${SITE}/api/unsubscribe?email=${encodeURIComponent(email.trim().toLowerCase())}&token=${token(email)}`;

function build(email, lang) {
  const e = lang === "es" ? es : en;
  const isEs = lang === "es";
  const url = `${SITE}/blog/${slug}${isEs ? "?lang=es" : ""}`;
  const cover = e.cover ? `${SITE}${e.cover}` : null;
  const label = isEs ? "Leer el ensayo" : "Read the essay";
  const kicker = isEs ? "Nuevo ensayo" : "New essay";
  const footer = isEs
    ? `Recibes este correo porque te suscribiste en antoniopulidosaez.com. <a href="${unsubUrl(email)}" style="color:#7a7266;">Cancelar la suscripción</a>`
    : `You're receiving this because you subscribed at antoniopulidosaez.com. <a href="${unsubUrl(email)}" style="color:#7a7266;">Unsubscribe</a>`;

  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f0e6;">
<div style="display:none;max-height:0;overflow:hidden;">${esc(e.excerpt || e.subtitle)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f0e6;"><tr><td align="center" style="padding:40px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
<tr><td style="padding-bottom:28px;border-bottom:1px solid rgba(27,24,21,0.12);font-family:Georgia,'Times New Roman',serif;font-size:26px;color:#1b1815;">A<span style="color:#a8371f;">.</span><span style="font-family:'Courier New',monospace;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#7a7266;padding-left:12px;">The In-Between</span></td></tr>
<tr><td style="padding:32px 0;font-family:Georgia,'Times New Roman',serif;color:#1b1815;">
<p style="font-family:'Courier New',monospace;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#a8371f;margin:0 0 16px;">${kicker}</p>
<h1 style="font-weight:normal;font-size:36px;line-height:1.08;margin:0 0 14px;">${esc(e.title)}</h1>
${e.subtitle ? `<p style="font-style:italic;font-size:20px;line-height:1.4;color:#5c554b;margin:0 0 24px;">${esc(e.subtitle)}</p>` : ""}
${cover ? `<a href="${url}"><img src="${cover}" alt="" width="560" style="display:block;width:100%;max-width:560px;height:auto;border-radius:6px;margin:0 0 24px;"></a>` : ""}
${e.excerpt ? `<p style="font-size:18px;line-height:1.6;color:#1b1815;margin:0 0 28px;">${esc(e.excerpt)}</p>` : ""}
<a href="${url}" style="display:inline-block;background:#a8371f;color:#f4f0e6;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:15px;padding:14px 26px;border-radius:10px;">${label} &rarr;</a>
<p style="font-size:18px;line-height:1.6;margin:32px 0 0;font-style:italic;">— Antonio</p>
</td></tr>
<tr><td style="padding-top:24px;border-top:1px solid rgba(27,24,21,0.12);font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#7a7266;">Antonio Pulido Sáez · Sevilla &amp; Washington, D.C.<br>${footer}</td></tr>
</table></td></tr></table></body></html>`;

  const text = `${e.title}\n${e.subtitle || ""}\n\n${e.excerpt || ""}\n\n${label}: ${url}\n\n— Antonio\n\n${isEs ? "Cancelar la suscripción" : "Unsubscribe"}: ${unsubUrl(email)}`;
  return {
    from: env.NEWSLETTER_FROM,
    to: [email],
    ...(env.NEWSLETTER_REPLY_TO ? { reply_to: env.NEWSLETTER_REPLY_TO } : {}),
    subject: e.title,
    html,
    text,
    headers: { "List-Unsubscribe": `<${unsubUrl(email)}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  };
}

// ---------- Destinatarios ----------
let recipients;
if (TEST) {
  recipients = [{ email: env.NEWSLETTER_TEST_TO, lang: "en" }, { email: env.NEWSLETTER_TEST_TO, lang: "es" }];
} else {
  const res = await db("subscribers?select=email,lang&order=created_at.asc");
  if (!res.ok) fail(`No pude leer los suscriptores de Supabase (${res.status})`);
  recipients = await res.json();
  if (!FORCE && !DRY) {
    const sent = await db(`newsletter_sends?slug=eq.${encodeURIComponent(slug)}&select=slug,sent_at`);
    const rows = sent.ok ? await sent.json() : [];
    if (rows.length) fail(`"${slug}" ya se envió el ${rows[0].sent_at}. Si de verdad quieres reenviarlo, añade --force`);
  }
}

console.log(`\nEnsayo: ${en.title}${es !== en ? ` / ${es.title}` : ""}`);
console.log(`Destinatarios: ${recipients.length}${TEST ? " (prueba: versión en inglés y en español a tu email)" : ""}`);
if (DRY) {
  recipients.forEach((r) => console.log(`  · ${r.email} (${r.lang || "en"})`));
  console.log("\n(Prueba en seco: no se ha enviado nada.)\n");
  process.exit(0);
}
if (!recipients.length) fail("No hay suscriptores todavía.");

// ---------- Envío por lotes de 100 ----------
let ok = 0;
for (let i = 0; i < recipients.length; i += 100) {
  const chunk = recipients.slice(i, i + 100).map((r) => build(r.email, r.lang === "es" ? "es" : "en"));
  const res = await fetch("https://api.resend.com/emails/batch", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(chunk),
  });
  if (!res.ok) fail(`Resend respondió ${res.status}: ${await res.text()}`);
  ok += chunk.length;
  await new Promise((r) => setTimeout(r, 700));
}

if (!TEST) {
  await db("newsletter_sends", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ slug, recipients: ok }),
  });
}
console.log(`\n✓ Enviado a ${ok} ${ok === 1 ? "persona" : "personas"}.\n`);
