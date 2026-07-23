import { getSupabaseAdmin } from "@/lib/supabase.server";

export type AdminUser = { id: string; metadata: Record<string, unknown> };

// Vérifie un access_token Supabase Auth (JWT) et renvoie l'utilisateur qu'il désigne — remplace
// l'ancien hash SHA-256 du mot de passe partagé. Le token expire ~1h côté Supabase (pas de
// refresh implémenté ici : choix assumé, reconnexion périodique plutôt qu'une session qui ne
// meurt jamais). `metadata` est renvoyé pour que changePassword puisse merger sans écraser
// d'autres champs éventuels plutôt que de compter sur le comportement merge/replace de l'API
// Supabase, qu'on ne veut pas présumer ici.
export async function getUserFromToken(token: string): Promise<AdminUser | null> {
  if (!token) return null;
  const supabase = await getSupabaseAdmin();
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return null;
  return { id: data.user.id, metadata: data.user.user_metadata ?? {} };
}

export async function verifyToken(token: string): Promise<boolean> {
  return (await getUserFromToken(token)) !== null;
}
