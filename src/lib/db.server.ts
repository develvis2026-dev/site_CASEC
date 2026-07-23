import { getSupabaseAdmin } from "@/lib/supabase.server";
import defaultStats from "@/data/stats.json";
import defaultPartners from "@/data/partners.json";

export type StatsData = typeof defaultStats;
export type PartnerEntry = { name_fr: string; name_en: string };
export type PartnerGroup = {
  category_key: string;
  icon: string;
  title_fr: string;
  title_en: string;
  partners: PartnerEntry[];
};
export type PartnersData = PartnerGroup[];

// "Si vide, renvoie le contenu par défaut" : vide au sens large — Supabase injoignable,
// table pas encore seedée, ou ligne absente. Le site public ne doit jamais planter à cause
// de l'admin. Remplace src/lib/kv.ts (même contrat de fonctions) après migration Supabase.
export async function readStats(): Promise<StatsData> {
  try {
    const supabase = await getSupabaseAdmin();
    const { data, error } = await supabase.from("site_stats").select("jeunes, pays, programmes, ans").eq("id", 1).single();
    if (error || !data) return defaultStats;
    return data as StatsData;
  } catch {
    return defaultStats;
  }
}

export async function writeStats(data: StatsData): Promise<void> {
  const supabase = await getSupabaseAdmin();
  const { error } = await supabase.from("site_stats").upsert({ id: 1, ...data, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}

export async function readPartners(): Promise<PartnersData> {
  try {
    const supabase = await getSupabaseAdmin();
    const { data, error } = await supabase
      .from("partner_groups")
      .select("category_key, icon, title_fr, title_en, partners")
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return defaultPartners as PartnersData;
    return data as PartnersData;
  } catch {
    return defaultPartners as PartnersData;
  }
}

export async function writePartners(data: PartnersData): Promise<void> {
  const supabase = await getSupabaseAdmin();
  const rows = data.map((group, index) => ({ ...group, sort_order: index, updated_at: new Date().toISOString() }));
  const { error: deleteError } = await supabase.from("partner_groups").delete().not("id", "is", null);
  if (deleteError) throw new Error(deleteError.message);
  if (rows.length === 0) return;
  const { error: insertError } = await supabase.from("partner_groups").insert(rows);
  if (insertError) throw new Error(insertError.message);
}

// Version générique du couple readStats/writeStats ci-dessus, pour les modules de contenu
// (activités, témoignages...). `secours` optionnel : un tableau vide par défaut, ou un
// fichier JSON seedé (ex. activites.json) pour les sections qui remplacent du contenu déjà
// visible sur le site public — sinon la section se viderait tant que personne n'a publié.
// `cle` == nom de la table Postgres (activites, temoignages, actualites, programmes,
// rapports, galerie) — mapping 1:1 conservé depuis les clés KV d'origine.
export async function readContent<T extends { id: string }>(cle: string, secours: T[] = []): Promise<T[]> {
  try {
    const supabase = await getSupabaseAdmin();
    const { data, error } = await supabase.from(cle).select("*").order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return secours;
    return data.map(({ sort_order: _sort_order, ...rest }) => rest as unknown as T);
  } catch {
    return secours;
  }
}

export async function writeContent<T extends { id: string }>(cle: string, data: T[]): Promise<void> {
  const supabase = await getSupabaseAdmin();
  const rows = data.map((item, index) => ({ ...item, sort_order: index }));
  const { error: deleteError } = await supabase.from(cle).delete().not("id", "is", null);
  if (deleteError) throw new Error(deleteError.message);
  if (rows.length === 0) return;
  const { error: insertError } = await supabase.from(cle).insert(rows);
  if (insertError) throw new Error(insertError.message);
}
