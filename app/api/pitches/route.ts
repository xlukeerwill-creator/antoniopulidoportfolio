import { NextResponse } from "next/server";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import {
  newsletterConfigured,
  sendEmail,
  welcomeEmail,
  pitchNotice,
  PITCH_TOPICS,
  type PitchTopic,
} from "@/lib/newsletter";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/*
  Recibe una propuesta de /blog/write:
  1. La guarda en Supabase (tabla "pitches").
  2. Si ha marcado la casilla, la suscribe a la newsletter (con su email de bienvenida).
  3. Te avisa por email; si respondes, le llega a quien la ha enviado.
*/
export async function POST(req: Request) {
  if (!supabaseConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }
  const b = await req.json().catch(() => ({}));
  if (b.website) return NextResponse.json({ ok: true }); // trampa anti-bots

  const name = String(b.name || "").trim();
  const email = String(b.email || "").trim().toLowerCase();
  const idea = String(b.idea || "").trim();
  const lang: "en" | "es" = b.lang === "es" ? "es" : "en";
  const subscribe = b.subscribe === true;
  const topics = (Array.isArray(b.topics) ? b.topics : [])
    .map(String)
    .filter((t: string): t is PitchTopic => t in PITCH_TOPICS)
    .filter((t: string, i: number, all: string[]) => all.indexOf(t) === i);

  if (name.length < 1 || name.length > 80) return NextResponse.json({ error: "invalid_name" }, { status: 400 });
  if (!EMAIL.test(email) || email.length > 200) return NextResponse.json({ error: "invalid_email" }, { status: 400 });
  if (idea.length < 20 || idea.length > 2000) return NextResponse.json({ error: "invalid_idea" }, { status: 400 });

  const res = await supabase("pitches", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ name, email, topics, idea, subscribe, lang }),
  });
  if (!res.ok) {
    console.error("pitches", res.status, await res.text().catch(() => ""));
    return NextResponse.json({ error: "server" }, { status: 500 });
  }

  // Suscripción a la newsletter (si ya estaba suscrito, no pasa nada)
  if (subscribe) {
    const sub = await supabase("subscribers?on_conflict=email", {
      method: "POST",
      headers: { Prefer: "return=representation,resolution=ignore-duplicates" },
      body: JSON.stringify({ email, lang }),
    }).catch(() => null);
    const inserted = sub?.ok ? await sub.json().catch(() => []) : [];
    if (Array.isArray(inserted) && inserted.length > 0 && newsletterConfigured()) {
      await sendEmail({ to: email, ...welcomeEmail(email, lang) }).catch(() => false);
    }
  }

  // Aviso para ti
  const notifyTo = process.env.COMMENTS_NOTIFY_TO || process.env.NEWSLETTER_REPLY_TO;
  if (notifyTo && newsletterConfigured()) {
    const notice = pitchNotice({ name, email, topics, idea, subscribe, lang });
    await sendEmail({ to: notifyTo, ...notice, replyTo: email, unsubscribe: false }).catch(() => false);
  }

  return NextResponse.json({ ok: true });
}
