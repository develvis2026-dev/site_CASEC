import { createFileRoute } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { useI18n } from "@/lib/i18n";
import { translations } from "@/lib/translations";
import { useDynamicMeta } from "@/lib/use-dynamic-meta";
import { StatCard } from "@/components/StatCard";
import { getSiteData } from "@/lib/admin.server";
import { Globe2, Building2, GraduationCap, Heart, Landmark, Radio, type LucideIcon } from "lucide-react";

export const Route = createFileRoute("/partners")({
  loader: () => getSiteData(),
  head: () => ({
    meta: [
      { title: translations.fr["meta.partners.title"] },
      { name: "description", content: translations.fr["meta.partners.description"] },
      { property: "og:title", content: translations.fr["meta.partners.title"] },
      { property: "og:url", content: "/partners" },
    ],
    links: [{ rel: "canonical", href: "/partners" }],
  }),
  component: PartnersPage,
});

// Mappe la clé texte de partners.json vers l'icône Lucide déjà utilisée pour cette catégorie
// — aucune nouvelle icône, juste les 6 déjà en place reliées par nom au lieu d'être en dur.
const ICONS: Record<string, LucideIcon> = {
  globe: Globe2,
  heart: Heart,
  landmark: Landmark,
  "graduation-cap": GraduationCap,
  building: Building2,
  radio: Radio,
};

function PartnersPage() {
  const { t, lang } = useI18n();
  useDynamicMeta("meta.partners.title", "meta.partners.description");
  const { stats, partners: partnerGroups } = Route.useLoaderData();
  const totalPartners = partnerGroups.reduce((sum, g) => sum + g.partners.length, 0);
  return (
    <Layout>
      <PageHeader eyebrow={t("nav.partners")} title={t("page.partners.title")} lead={t("page.partners.lead")} />

      <section className="container-x mx-auto max-w-7xl pt-20">
        <div className="flex items-center gap-2 text-sm font-semibold text-primary">
          <span className="font-display text-2xl">{totalPartners}</span> {t("partners.active_count")}
        </div>
      </section>

      <section className="container-x mx-auto max-w-7xl py-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {partnerGroups.map((group) => {
            const Icon = ICONS[group.icon];
            return (
              <article key={group.category_key} className="p-8 rounded-3xl border border-border bg-card hover:border-primary/40 hover:shadow-soft transition">
                <div className="size-12 rounded-2xl gradient-brand grid place-items-center text-primary-foreground shadow-brand mb-5">
                  <Icon className="size-5" />
                </div>
                <h2 className="font-display text-xl font-semibold">{lang === "fr" ? group.title_fr : group.title_en}</h2>
                <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                  {group.partners.map((p, pi) => (
                    <li key={pi} className="flex gap-2"><span className="text-primary">•</span>{lang === "fr" ? p.name_fr : p.name_en}</li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      <section className="bg-secondary text-white">
        <div className="container-x mx-auto max-w-7xl py-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <div className="text-xs uppercase tracking-[0.22em] text-primary font-semibold">
              {lang === "fr" ? "Reconnaissance" : "Recognition"}
            </div>
            <h2 className="mt-3 font-display text-3xl md:text-4xl font-bold leading-tight">
              {lang === "fr"
                ? "Champion CIVICUS SPEAK! 2019"
                : "CIVICUS SPEAK! Campaign Champion 2019"}
            </h2>
            <p className="mt-5 text-white/75 leading-relaxed">
              {lang === "fr"
                ? "CASEC | ACSAC a été distingué par CIVICUS comme Champion de la campagne mondiale SPEAK! pour son engagement pour la justice sociale et la voix de la jeunesse africaine."
                : "CASEC | ACSAC was distinguished by CIVICUS as Champion of the global SPEAK! Campaign for its commitment to social justice and the voice of African youth."}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <StatCard variant="dark" value={stats.pays} label={t("stats.countries")} />
            <StatCard variant="dark" value={stats.jeunes} label={t("stats.youth")} />
            <StatCard variant="dark" value={stats.programmes} label={t("stats.programs")} suffix="" />
            <StatCard variant="dark" value={stats.ans} label={t("stats.years")} suffix="" />
          </div>
        </div>
      </section>
    </Layout>
  );
}
