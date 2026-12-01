// Acceso a Supabase desde el servidor (nunca desde el navegador).
// Necesita dos variables de entorno: SUPABASE_URL y SUPABASE_SECRET_KEY.

export function supabaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);
}

export async function supabase(path: string, init: RequestInit = {}) {
  const url = process.env.SUPABASE_URL!;
  const key = process.env.SUPABASE_SECRET_KEY!;
  const headers: Record<string, string> = {
    apikey: key,
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string>),
  };
  // Las claves antiguas (service_role) son JWT y van también como Bearer
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  return fetch(`${url}/rest/v1/${path}`, { ...init, headers, cache: "no-store" });
}
