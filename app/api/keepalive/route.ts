import { NextResponse } from "next/server";
import { supabase, supabaseConfigured } from "@/lib/supabase";

// Consulta mínima diaria para que Supabase no pause el proyecto por inactividad.
// La lanza Vercel automáticamente (ver vercel.json).
export const dynamic = "force-dynamic";

export async function GET() {
  if (!supabaseConfigured()) return NextResponse.json({ ok: false, reason: "not_configured" });
  const res = await supabase("subscribers?select=id&limit=1");
  return NextResponse.json({ ok: res.ok, at: new Date().toISOString() });
}
