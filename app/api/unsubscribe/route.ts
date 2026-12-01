import { supabase, supabaseConfigured } from "@/lib/supabase";
import { validUnsubscribeToken } from "@/lib/newsletter";

/*
  Baja de la newsletter.
  - GET: muestra una página con un botón para confirmar (así los filtros
    antispam que abren enlaces no dan de baja a nadie sin querer).
  - POST: da de baja. También lo usan Gmail/Apple Mail con su botón
    "Cancelar suscripción" (List-Unsubscribe-Post).
*/

function page(title: string, text: string, form = "") {
  return new Response(
    `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f4f0e6;font-family:Georgia,'Times New Roman',serif;color:#1b1815;">
<main style="max-width:460px;padding:32px;text-align:center;">
<p style="font-size:30px;margin:0 0 24px;">A<span style="color:#a8371f;">.</span></p>
<h1 style="font-weight:normal;font-size:30px;line-height:1.15;margin:0 0 16px;">${title}</h1>
<p style="font-size:17px;line-height:1.6;color:#5c554b;margin:0 0 28px;">${text}</p>${form}
<p style="margin-top:32px;font-family:Arial,sans-serif;font-size:13px;"><a href="/blog" style="color:#7a7266;">antoniopulidosaez.com/blog</a></p>
</main></body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}

function params(req: Request) {
  const u = new URL(req.url);
  return { email: (u.searchParams.get("email") || "").trim().toLowerCase(), token: u.searchParams.get("token") || "" };
}

export async function GET(req: Request) {
  const { email, token } = params(req);
  if (!email || !validUnsubscribeToken(email, token)) {
    return page("This link isn't valid", "The unsubscribe link looks incomplete. Reply to any email and I'll remove you by hand.");
  }
  const action = `/api/unsubscribe?email=${encodeURIComponent(email)}&token=${encodeURIComponent(token)}`;
  return page(
    "Unsubscribe?",
    `You'll stop receiving new essays at <strong>${email.replace(/</g, "&lt;")}</strong>. / Dejarás de recibir los próximos ensayos.`,
    `<form method="post" action="${action}"><button type="submit" style="background:#a8371f;color:#f4f0e6;border:0;border-radius:10px;padding:14px 26px;font-size:15px;font-family:Arial,sans-serif;cursor:pointer;">Unsubscribe · Cancelar suscripción</button></form>`
  );
}

export async function POST(req: Request) {
  const { email, token } = params(req);
  if (!email || !validUnsubscribeToken(email, token)) {
    return page("This link isn't valid", "The unsubscribe link looks incomplete.");
  }
  if (supabaseConfigured()) {
    await supabase(`subscribers?email=eq.${encodeURIComponent(email)}`, { method: "DELETE" });
  }
  return page("You're unsubscribed.", "You won't receive any more emails. Thanks for reading. / Tu suscripción se ha cancelado. Gracias por leer.");
}
