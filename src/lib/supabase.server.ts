import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Client service_role uniquement : jamais de clé anon, tout passe par les server functions
// TanStack Start (même principe que getKv() avant migration) — le navigateur ne parle jamais
// directement à Supabase. Recréé à chaque appel (pas de singleton module-level) : pas d'I/O
// réseau à la construction, cohérent avec le style sans état des Workers.
export async function getSupabaseAdmin(): Promise<SupabaseClient> {
  const { env } = await import("cloudflare:workers");
  const vars = env as Record<string, string | undefined>;
  const url = vars.SUPABASE_URL;
  const key = vars.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY manquants (voir wrangler.jsonc / .dev.vars).");
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
