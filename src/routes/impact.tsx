import { createFileRoute } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { useI18n } from "@/lib/i18n";
import { translations } from "@/lib/translations";
import { useDynamicMeta } from "@/lib/use-dynamic-meta";
import { StatCard } from "@/components/StatCard";
import { getSiteData } from "@/lib/admin.server";
import { getTemoignages, getActualites } from "@/lib/content.server";
import { ExternalLink } from "lucide-react";

export const Route = createFileRoute("/impact")({
  loader: async () => {
    const [site, temoignages, actualites] = await Promise.all([getSiteData(), getTemoignages(), getActualites()]);
    return { ...site, temoignages, actualites };
  },
  head: () => ({
    meta: [
      { title: translations.fr["meta.impact.title"] },
      { name: "description", content: translations.fr["meta.impact.description"] },
      { property: "og:title", content: translations.fr["meta.impact.title"] },
      { property: "og:url", content: "/impact" },
    ],
    links: [{ rel: "canonical", href: "/impact" }],
  }),
  component: ImpactPage,
});

function ImpactPage() {
  const { t, lang } = useI18n();
  useDynamicMeta("meta.impact.title", "meta.impact.description");
  const { stats: statsData, temoignages, actualites } = Route.useLoaderData();
  // Les 4 premières reprennent les chiffres canoniques (identiques sur les 5 pages qui les
  // affichent) ; les 3 suivantes sont spécifiques à cette page.
  const stats = [
    { value: statsData.jeunes, suffix: "+", label: t("stats.youth") },
    { value: statsData.pays, suffix: "+", label: t("stats.countries") },
    { value: statsData.programmes, suffix: "", label: t("stats.programs") },
    { value: statsData.ans, suffix: "", label: t("stats.years") },
    { value: 14, suffix: "", label: lang === "fr" ? "Formations dispensées" : "Trainings delivered" },
    { value: 250, suffix: "", label: lang === "fr" ? "Participants Forum YSD 2019" : "YSD Forum 2019 participants" },
    { value: 20, suffix: "+", label: lang === "fr" ? "Partenaires actifs" : "Active partners" },
  ];
  const stories = temoignages
    .filter((t) => t.type === "texte")
    .map((t) => ({
      name: t.nom,
      role: lang === "fr" ? t.role_fr : t.role_en,
      q: lang === "fr" ? t.texte_fr : t.texte_en,
    }));
  return (
    <Layout>
      <PageHeader eyebrow={t("nav.impact")} title={t("page.impact.title")} lead={t("page.impact.lead")} />
      <section className="container-x mx-auto max-w-7xl py-20">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {stats.map((s) => (
            <StatCard key={s.label} variant="card" value={s.value} suffix={s.suffix} label={s.label} />
          ))}
        </div>
      </section>
      <section className="bg-muted/40 border-y border-border">
        <div className="container-x mx-auto max-w-7xl py-20">
          <h2 className="font-display text-3xl md:text-4xl font-bold max-w-xl">{lang === "fr" ? "Voix de la jeunesse africaine" : "Voices of African youth"}</h2>
          <div className="mt-10 grid md:grid-cols-3 gap-6">
            {stories.map((s) => (
              <figure key={s.name} className="p-8 rounded-3xl bg-card border border-border">
                <blockquote className="text-base leading-relaxed text-ink">"{s.q}"</blockquote>
                <figcaption className="mt-5 text-sm">
                  <div className="font-semibold">{s.name}</div>
                  <div className="text-muted-foreground">{s.role}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x mx-auto max-w-7xl py-20">
        <div className="text-xs uppercase tracking-[0.22em] text-primary font-semibold">
          {lang === "fr" ? "Activités & actualités" : "Activities & news"}
        </div>
        <h2 className="mt-3 font-display text-3xl md:text-5xl font-bold leading-tight max-w-3xl">
          {lang === "fr" ? "Temps forts du CASEC | ACSAC" : "CASEC | ACSAC highlights"}
        </h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          {lang === "fr"
            ? "Une sélection de moments marquants partagés sur nos réseaux sociaux depuis 2018."
            : "A curated selection of milestones shared on our social channels since 2018."}
        </p>
        <ol className="mt-12 relative border-l border-border ml-3 space-y-10">
          {actualites.map((a) => {
            const titre = lang === "fr" ? a.titre_fr : a.titre_en;
            const description = lang === "fr" ? a.description_fr : a.description_en;
            return (
              <li key={a.id} className="pl-8 relative">
                <span className="absolute -left-[7px] top-2 size-3 rounded-full bg-primary ring-4 ring-background" />
                <h3 className="font-display text-xl md:text-2xl font-semibold">{titre}</h3>
                <p className="mt-2 text-muted-foreground leading-relaxed max-w-2xl">{description}</p>
                {a.lien && (
                  <a href={a.lien} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                    {lang === "fr" ? "En savoir plus" : "Read more"} <ExternalLink className="size-3.5" />
                  </a>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </Layout>
  );
}
