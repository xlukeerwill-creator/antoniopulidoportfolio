import { NextResponse } from "next/server";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { getAllThoughtSlugs } from "@/lib/thoughts";

// "Esto me ha hecho pensar": un contador por ensayo
const valid = (slug: string) => getAllThoughtSlugs().includes(slug);

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get("slug") || "";
  if (!valid(slug) || !supabaseConfigured()) return NextResponse.json({ count: null });
  const res = await supabase(`reactions?slug=eq.${slug}&select=count`);
  const rows = res.ok ? await res.json().catch(() => []) : null;
  return NextResponse.json({ count: rows ? rows[0]?.count ?? 0 : null });
}

export async function POST(req: Request) {
  if (!supabaseConfigured()) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const b = await req.json().catch(() => ({}));
  const slug = String(b.slug || "");
  const delta = b.delta === -1 ? -1 : 1;
  if (!valid(slug)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const res = await supabase("rpc/react", {
    method: "POST",
    body: JSON.stringify({ p_slug: slug, p_delta: delta }),
  });
  if (!res.ok) return NextResponse.json({ error: "server" }, { status: 500 });
  return NextResponse.json({ count: await res.json() });
}
