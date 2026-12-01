import { NextResponse } from "next/server";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { newsletterConfigured, sendEmail, commentNotice } from "@/lib/newsletter";
import { getAllThoughtsMeta } from "@/lib/thoughts";

const SLUG = /^[a-z0-9-]{1,120}$/;

// Lista los comentarios aprobados de un ensayo
export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get("slug") || "";
  if (!SLUG.test(slug)) return NextResponse.json({ comments: [] });
  if (!supabaseConfigured()) return NextResponse.json({ comments: [], disabled: true });

  const res = await supabase(
    `comments?slug=eq.${slug}&approved=eq.true&select=id,name,body,created_at&order=created_at.asc`
  );
  if (!res.ok) return NextResponse.json({ comments: [] });
  return NextResponse.json({ comments: await res.json() });
}

// Recibe un comentario nuevo; queda pendiente hasta que lo apruebes en Supabase
export async function POST(req: Request) {
  if (!supabaseConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }
  const b = await req.json().catch(() => ({}));
  if (b.website) return NextResponse.json({ ok: true }); // trampa anti-bots

  const slug = String(b.slug || "");
  const name = String(b.name || "").trim();
  const email = String(b.email || "").trim().toLowerCase();
  const text = String(b.body || "").trim();

  if (!SLUG.test(slug) || name.length < 1 || name.length > 80 || text.length < 2 || text.length > 3000 || email.length > 200) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const res = await supabase("comments", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ slug, name, email: email || null, body: text }),
  });
  if (!res.ok) return NextResponse.json({ error: "server" }, { status: 500 });

  // Te avisa por email con botones para aprobar o borrar
  const notifyTo = process.env.COMMENTS_NOTIFY_TO || process.env.NEWSLETTER_REPLY_TO;
  const [row] = await res.json().catch(() => []);
  if (row?.id && notifyTo && newsletterConfigured()) {
    const title = getAllThoughtsMeta().find((p) => p.slug === slug)?.title || slug;
    const notice = commentNotice({ id: row.id, slug, title, name, email: email || null, body: text });
    await sendEmail({ to: notifyTo, ...notice, replyTo: email || undefined, unsubscribe: false }).catch(() => false);
  }
  return NextResponse.json({ ok: true });
}
