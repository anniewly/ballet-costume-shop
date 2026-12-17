// Supabase pauses free projects after 7 days without activity. This runs once a
// day on Netlify and makes one tiny request so the shop's database never sleeps.
// It does nothing until SUPABASE_URL and SUPABASE_SECRET_KEY are set.

export default async function keepSupabaseAwake(): Promise<Response> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return new Response("Supabase isn't configured; skipped.");

  const res = await fetch(`${url}/rest/v1/costumes?select=slug&limit=1`, {
    headers: { apikey: key },
  });
  if (!res.ok) {
    console.error(`Supabase ping failed: ${res.status} ${await res.text()}`);
    return new Response("Ping failed", { status: 500 });
  }
  return new Response("Supabase is awake.");
}

export const config = { schedule: "@daily" };
