import { NextResponse } from "next/server";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { newsletterConfigured, sendEmail, welcomeEmail } from "@/lib/newsletter";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  if (!supabaseConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const lang = body.lang === "es" ? "es" : "en";
  if (body.website) return NextResponse.json({ ok: true }); // trampa anti-bots
  if (!EMAIL.test(email) || email.length > 200) {
    return NextResponse.json({ error: "invalid_email" }, { status: 400 });
  }

  // Inserta; si el email ya existía no hace nada (y devuelve una lista vacía)
  const res = await supabase("subscribers?on_conflict=email", {
    method: "POST",
    headers: { Prefer: "return=representation,resolution=ignore-duplicates" },
    body: JSON.stringify({ email, lang }),
  });
  if (!res.ok && res.status !== 409) {
    return NextResponse.json({ error: "server" }, { status: 500 });
  }

  // Email de bienvenida solo a los suscriptores nuevos
  const inserted = res.ok ? await res.json().catch(() => []) : [];
  if (Array.isArray(inserted) && inserted.length > 0 && newsletterConfigured()) {
    const w = welcomeEmail(email, lang);
    await sendEmail({ to: email, ...w }).catch(() => false);
  }
  return NextResponse.json({ ok: true });
}
