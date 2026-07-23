import { z } from "zod";
import { createServerFn } from "@tanstack/react-start";
import { readStats, readPartners, writeStats, writePartners, type StatsData, type PartnersData } from "@/lib/db.server";
import { getUserFromToken, verifyToken } from "@/lib/auth.server";
import { getSupabaseAdmin } from "@/lib/supabase.server";

// Pas de rate-limit/journal de connexion custom ici : Supabase Auth protège déjà l'endpoint
// de connexion (GoTrue) et journalise chaque tentative dans son propre dashboard — inutile
// de reconstruire ça pour un compte admin unique et non public.
export const adminLogin = createServerFn({ method: "POST" })
  .validator((data: unknown) => z.object({ email: z.string().email(), password: z.string().min(1) }).parse(data))
  .handler(
    async ({ data }): Promise<{ ok: true; token: string; mustChangePassword: boolean } | { ok: false; error: string }> => {
      const supabase = await getSupabaseAdmin();
      const { data: session, error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });
      if (error || !session.session) {
        return { ok: false, error: "Identifiants incorrects." };
      }
      const mustChangePassword = session.user.user_metadata?.must_change_password === true;
      return { ok: true, token: session.session.access_token, mustChangePassword };
    },
  );

// Révoque la session Supabase liée au token (pas juste un oubli côté navigateur) : sans ça,
// un token "déconnecté" côté client restait valide jusqu'à son expiration naturelle (~1h).
// Best-effort : même si la révocation échoue (token déjà expiré, etc.), le client nettoie
// sessionStorage dans tous les cas, donc l'utilisateur est déconnecté localement quoi qu'il arrive.
export const adminLogout = createServerFn({ method: "POST" })
  .validator((data: unknown) => z.object({ token: z.string() }).parse(data))
  .handler(async ({ data }): Promise<{ ok: true }> => {
    const supabase = await getSupabaseAdmin();
    try {
      await supabase.auth.admin.signOut(data.token, "global");
    } catch {
      // best-effort, voir commentaire ci-dessus
    }
    return { ok: true };
  });

// Utilisée à la fois pour le changement forcé (première connexion) et le changement volontaire
// (onglet Paramètres) — même fonction, seul le contexte d'appel côté UI diffère.
export const changePassword = createServerFn({ method: "POST" })
  .validator((data: unknown) => z.object({ token: z.string(), newPassword: z.string().min(8, "8 caractères minimum.") }).parse(data))
  .handler(async ({ data }): Promise<{ ok: true } | { ok: false; error: string }> => {
    const user = await getUserFromToken(data.token);
    if (!user) {
      return { ok: false, error: "Non autorisé — reconnectez-vous." };
    }
    const supabase = await getSupabaseAdmin();
    const { error } = await supabase.auth.admin.updateUserById(user.id, {
      password: data.newPassword,
      user_metadata: { ...user.metadata, must_change_password: false },
    });
    if (error) {
      return { ok: false, error: "Échec de la mise à jour du mot de passe." };
    }
    return { ok: true };
  });

export const getSiteData = createServerFn({ method: "GET" }).handler(async () => {
  const [stats, partners] = await Promise.all([readStats(), readPartners()]);
  return { stats, partners };
});

const statsSchema = z.object({
  jeunes: z.number().int().nonnegative(),
  pays: z.number().int().nonnegative(),
  programmes: z.number().int().nonnegative(),
  ans: z.number().int().nonnegative(),
});

const partnersSchema = z.array(
  z.object({
    category_key: z.string(),
    icon: z.string(),
    title_fr: z.string(),
    title_en: z.string(),
    partners: z.array(z.object({ name_fr: z.string(), name_en: z.string() })),
  }),
);

export const saveSiteData = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({ token: z.string(), stats: statsSchema, partners: partnersSchema })
      .parse(data),
  )
  .handler(async ({ data }): Promise<{ ok: true } | { ok: false; error: string }> => {
    if (!(await verifyToken(data.token))) {
      return { ok: false, error: "Non autorisé — reconnectez-vous." };
    }
    try {
      await Promise.all([
        writeStats(data.stats as StatsData),
        writePartners(data.partners as PartnersData),
      ]);
      return { ok: true };
    } catch (error) {
      console.error("Échec d'écriture dans Supabase :", error);
      return {
        ok: false,
        error: "Supabase n'est pas configuré (voir .dev.vars / secrets Cloudflare) — impossible de publier.",
      };
    }
  });
