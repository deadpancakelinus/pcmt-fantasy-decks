// Works out every deck's score for the database: public.score_decks() (setup/deck-scores.sql) posts everything the scoring
// needs and saves what comes back. This has no database access of its own beyond checking that the call came from there.
import { score } from "./score.js";

Deno.serve(async (req: Request) => {
  const say = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
  if (req.method !== "POST") return say({ error: "POST only" }, 405);
  const key = req.headers.get("x-score-key") || "";
  if (!/^[0-9a-f]{64}$/.test(key)) return say({ error: "not allowed" }, 401);
  const api = Deno.env.get("SUPABASE_ANON_KEY") || "";
  const ok = await fetch(Deno.env.get("SUPABASE_URL") + "/rest/v1/rpc/score_key_ok", {
    method: "POST", headers: { apikey: api, Authorization: "Bearer " + api, "Content-Type": "application/json" }, body: JSON.stringify({ p_key: key }),
  }).then((r) => r.ok ? r.json() : false).catch(() => false);
  if (ok !== true) return say({ error: "not allowed" }, 401);
  try { return say(score(await req.json())); } catch (e) { return say({ error: String((e as Error)?.message || e) }, 500); }
});
