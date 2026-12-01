import { supabase, supabaseConfigured } from "@/lib/supabase";
import { validSignedLink, esc } from "@/lib/newsletter";
import { getAllThoughtsMeta } from "@/lib/thoughts";

/*
  Aprobar o borrar un comentario desde el email de aviso.
  - GET: muestra el comentario y un botón para confirmar (los filtros de
    correo que abren enlaces no pueden aprobar ni borrar nada solos).
  - POST: aplica la acción.
*/

const ACTIONS = { approve: "Aprobar y publicar", delete: "Borrar" } as const;
type Action = keyof typeof ACTIONS;

function page(title: string, html: string) {
  return new Response(
    `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title></head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f4f0e6;font-family:Georgia,'Times New Roman',serif;color:#1b1815;">
<main style="max-width:520px;width:100%;padding:32px;box-sizing:border-box;">
<p style="font-size:30px;margin:0 0 24px;">A<span style="color:#a8371f;">.</span></p>
<h1 style="font-weight:normal;font-size:30px;line-height:1.15;margin:0 0 20px;">${title}</h1>${html}
</main></body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}

function read(req: Request) {
  const u = new URL(req.url);
  const id = Number(u.searchParams.get("id"));
  const action = u.searchParams.get("action") as Action;
  const token = u.searchParams.get("token") || "";
  const ok = Number.isInteger(id) && id > 0 && action in ACTIONS && validSignedLink(`${id}:${action}`, token);
  return { id, action, token, ok };
}

const invalid = () => page("Enlace no válido", `<p style="font-size:17px;color:#5c554b;">Este enlace está incompleto o ha caducado. Puedes moderar el comentario desde Supabase.</p>`);

async function getComment(id: number) {
  const res = await supabase(`comments?id=eq.${id}&select=id,slug,name,email,body,approved`);
  const rows = res.ok ? await res.json() : [];
  return rows[0] as { id: number; slug: string; name: string; email: string | null; body: string; approved: boolean } | undefined;
}

const essayLink = (slug: string) => {
  const title = getAllThoughtsMeta().find((p) => p.slug === slug)?.title || slug;
  return `<a href="/blog/${slug}#comments" style="color:#a8371f;">${esc(title)}</a>`;
};

export async function GET(req: Request) {
  const { id, action, token, ok } = read(req);
  if (!ok || !supabaseConfigured()) return invalid();
  const c = await getComment(id);
  if (!c) return page("Ya no existe", `<p style="font-size:17px;color:#5c554b;">Este comentario ya se borró.</p>`);
  if (action === "approve" && c.approved) {
    return page("Ya está publicado", `<p style="font-size:17px;color:#5c554b;">Puedes verlo en ${essayLink(c.slug)}.</p>`);
  }
  const danger = action === "delete";
  return page(
    danger ? "¿Borrar este comentario?" : "¿Publicar este comentario?",
    `<p style="font-family:Arial,sans-serif;font-size:14px;color:#5c554b;margin:0 0 14px;"><strong style="color:#1b1815;">${esc(c.name)}</strong> en ${essayLink(c.slug)}</p>
<div style="border-left:3px solid #a8371f;padding:4px 0 4px 18px;font-size:19px;line-height:1.55;margin:0 0 28px;">${esc(c.body).replace(/\n/g, "<br>")}</div>
<form method="post" action="/api/comments/moderate?id=${id}&action=${action}&token=${encodeURIComponent(token)}">
<button type="submit" style="background:${danger ? "#1b1815" : "#a8371f"};color:#f4f0e6;border:0;border-radius:10px;padding:14px 26px;font-size:15px;font-family:Arial,sans-serif;cursor:pointer;">${ACTIONS[action]}</button>
</form>`
  );
}

export async function POST(req: Request) {
  const { id, action, ok } = read(req);
  if (!ok || !supabaseConfigured()) return invalid();
  const c = await getComment(id);
  if (!c) return page("Ya no existe", `<p style="font-size:17px;color:#5c554b;">Este comentario ya se borró.</p>`);

  const res =
    action === "approve"
      ? await supabase(`comments?id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ approved: true }) })
      : await supabase(`comments?id=eq.${id}`, { method: "DELETE" });
  if (!res.ok) return page("Algo ha fallado", `<p style="font-size:17px;color:#5c554b;">No se pudo guardar. Inténtalo otra vez en un momento.</p>`);

  return action === "approve"
    ? page("Publicado ✓", `<p style="font-size:17px;color:#5c554b;">El comentario de ${esc(c.name)} ya se ve en ${essayLink(c.slug)}.</p>`)
    : page("Borrado", `<p style="font-size:17px;color:#5c554b;">El comentario de ${esc(c.name)} se ha eliminado.</p>`);
}
