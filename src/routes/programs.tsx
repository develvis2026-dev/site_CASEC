import { createFileRoute } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { useI18n } from "@/lib/i18n";
import { translations } from "@/lib/translations";
import { useDynamicMeta } from "@/lib/use-dynamic-meta";
import { getSiteData } from "@/lib/admin.server";
import { Users, GraduationCap, Rocket, Leaf, Handshake, Heart, Network, Sparkles, Megaphone } from "lucide-react";

export const Route = createFileRoute("/programs")({
  loader: () => getSiteData(),
  head: () => ({
    meta: [
      { title: translations.fr["meta.programs.title"] },
      { name: "description", content: translations.fr["meta.programs.description"] },
      { property: "og:title", content: translations.fr["meta.programs.title"] },
      { property: "og:url", content: "/programs" },
    ],
    links: [{ rel: "canonical", href: "/programs" }],
  }),
  component: Programs,
});

function Programs() {
  const { t, lang } = useI18n();
  useDynamicMeta("meta.programs.title", "meta.programs.description");
  const { stats } = Route.useLoaderData();
  const items = [
    { icon: Users, key: "leadership" },
    { icon: GraduationCap, key: "education" },
    { icon: Rocket, key: "employability" },
    { icon: Leaf, key: "sdg" },
    { icon: Handshake, key: "community" },
    { icon: Heart, key: "peace" },
    { icon: Network, key: "digital" },
    { icon: Sparkles, key: "innovation" },
    { icon: Megaphone, key: "humanitarian" },
  ] as const;
  const flagships = lang === "fr" ? [
    { n: "Forum YSD", t: "Jeunesse & Développement Durable", d: "Forum panafricain réunissant gouvernements, ONU, société civile, secteur privé et jeunes autour des ODD. Édition 2019 : 250 participants, 20 panélistes, 6 sessions sur 2 jours.", tag: "Depuis 2018" },
    { n: "Youth Talks", t: "For a better world", d: "Web-série et plateforme de dialogue valorisant les voix de jeunes leaders africains et mondiaux engagés pour le changement social.", tag: `+${stats.jeunes.toLocaleString("fr-FR")} jeunes · ${stats.pays} pays` },
    { n: "E-Learning Center", t: "Formation & Insertion", d: "Centre de formation hybride : 14 trainings dispensés depuis 2020, certifications internationales, accompagnement à l'employabilité.", tag: "+150 apprenants · 7 pays" },
  ] : [
    { n: "YSD Forum", t: "Youth & Sustainable Development", d: "Pan-African forum bringing together governments, UN, civil society, private sector and youth around the SDGs. 2019 edition: 250 participants, 20 panelists, 6 sessions over 2 days.", tag: "Since 2018" },
    { n: "Youth Talks", t: "For a better world", d: "Web series and dialogue platform amplifying the voices of African and global youth leaders driving social change.", tag: `${stats.jeunes.toLocaleString("en-US")}+ youth · ${stats.pays} countries` },
    { n: "E-Learning Center", t: "Training & Employability", d: "Hybrid training hub: 14 trainings delivered since 2020, international certifications and employability support.", tag: "150+ learners · 7 countries" },
  ];

  return (
    <Layout>
      <PageHeader eyebrow={t("programs.eyebrow")} title={t("page.programs.title")} lead={t("page.programs.lead")} />

      <section className="container-x mx-auto max-w-7xl pt-20">
        <div className="text-xs uppercase tracking-[0.22em] text-primary font-semibold">
          {lang === "fr" ? "Initiatives phares" : "Flagship initiatives"}
        </div>
        <h2 className="mt-3 font-display text-3xl md:text-4xl font-bold max-w-2xl">
          {lang === "fr" ? "Trois moteurs d'impact panafricain" : "Three engines of pan-African impact"}
        </h2>
        <div className="mt-10 grid md:grid-cols-3 gap-5">
          {flagships.map((f) => (
            <article key={f.n} className="relative p-8 rounded-3xl bg-secondary text-white overflow-hidden">
              <div className="absolute -top-10 -right-10 size-40 rounded-full bg-primary/20 blur-3xl" />
              <div className="relative">
                <div className="text-xs uppercase tracking-[0.22em] text-primary font-semibold">{f.tag}</div>
                <div className="mt-3 font-display text-2xl font-bold">{f.n}</div>
                <div className="text-white/70 text-sm">{f.t}</div>
                <p className="mt-5 text-sm text-white/80 leading-relaxed">{f.d}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="container-x mx-auto max-w-7xl py-20">
        <div className="text-xs uppercase tracking-[0.22em] text-primary font-semibold mb-3">
          {lang === "fr" ? "Domaines d'action" : "Areas of action"}
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map(({ icon: Icon, key }) => (
          <article key={key} className="p-8 rounded-3xl border border-border bg-card hover:shadow-soft hover:border-primary/40 transition group">
            <div className="size-12 rounded-2xl gradient-brand grid place-items-center text-primary-foreground shadow-brand mb-5 group-hover:scale-105 transition">
              <Icon className="size-5" />
            </div>
            <h3 className="font-display text-xl font-semibold">{t(`p.${key}.title` as const)}</h3>
            <p className="mt-3 text-muted-foreground leading-relaxed text-sm">{t(`p.${key}.desc` as const)}</p>
          </article>
        ))}
        </div>
      </section>
    </Layout>
  );
}
