import { createFileRoute } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { useI18n } from "@/lib/i18n";
import { translations } from "@/lib/translations";
import { useDynamicMeta } from "@/lib/use-dynamic-meta";
import { getSiteData } from "@/lib/admin.server";
import { Target, Eye, Heart } from "lucide-react";

export const Route = createFileRoute("/about")({
  loader: () => getSiteData(),
  head: () => ({
    meta: [
      { title: translations.fr["meta.about.title"] },
      { name: "description", content: translations.fr["meta.about.description"] },
      { property: "og:title", content: translations.fr["meta.about.title"] },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { t, lang } = useI18n();
  useDynamicMeta("meta.about.title", "meta.about.description");
  const { stats } = Route.useLoaderData();
  const blocks = [
    { icon: Target, title: t("about.mission.title"), body: t("about.mission.body") },
    { icon: Eye, title: t("about.vision.title"), body: t("about.vision.body") },
    { icon: Heart, title: t("about.values.title"), body: t("about.values.body") },
  ];
  return (
    <Layout>
      <PageHeader eyebrow={t("about.eyebrow")} title={t("page.about.title")} lead={t("page.about.lead")} />

      <section className="container-x mx-auto max-w-7xl py-20 grid md:grid-cols-3 gap-6">
        {blocks.map(({ icon: Icon, title, body }) => (
          <article key={title} className="p-8 rounded-3xl border border-border bg-card hover:shadow-soft transition">
            <div className="size-12 rounded-2xl gradient-brand grid place-items-center text-primary-foreground shadow-brand mb-5"><Icon className="size-5" /></div>
            <h2 className="font-display text-xl font-semibold">{title}</h2>
            <p className="mt-3 text-muted-foreground leading-relaxed text-sm">{body}</p>
          </article>
        ))}
      </section>

      <section className="bg-muted/40 border-y border-border">
        <div className="container-x mx-auto max-w-7xl py-20 grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <div className="text-xs uppercase tracking-[0.22em] text-primary font-semibold">
              {lang === "fr" ? "Notre histoire" : "Our story"}
            </div>
            <h2 className="mt-3 font-display text-3xl md:text-4xl font-bold leading-tight">
              {lang === "fr" ? "Au service des communautés africaines depuis 1997" : "Serving African communities since 1997"}
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-5 text-muted-foreground leading-relaxed">
            <p>{lang === "fr"
              ? "Fondé le 15 février 1997 à Cotonou (Bénin), le CASEC | ACSAC est né comme cadre de réflexion et de mise en œuvre de plans d'action pour le développement communautaire en Afrique. Depuis 2018, le Centre s'est redynamisé autour d'une nouvelle orientation stratégique axée sur les Jeunes et le Développement Durable."
              : "Founded on 15 February 1997 in Cotonou (Benin), CASEC | ACSAC was created as a framework for reflection and implementation of action plans for community development in Africa. Since 2018, the Centre has refocused around a strategic vision centered on Youth and Sustainable Development."}</p>
            <p>{lang === "fr"
              ? `Le CASEC a déployé trois grandes initiatives panafricaines — le Forum Jeunesse et Développement Durable, le E-Learning & Training Center et Youth Talks — qui ont mobilisé plus de ${stats.jeunes.toLocaleString("fr-FR")} jeunes provenant de plus de ${stats.pays} pays. Le Centre s'organise autour de 3 pôles d'intervention et ${stats.programmes} domaines d'action alignés sur les ODD.`
              : `CASEC has deployed three major pan-African initiatives — the Youth & Sustainable Development Forum, the E-Learning & Training Center and Youth Talks — mobilizing more than ${stats.jeunes.toLocaleString("fr-FR")} youth from over ${stats.pays} countries. The Centre is structured around 3 intervention hubs and ${stats.programmes} fields of action aligned with the SDGs.`}</p>
          </div>
        </div>
      </section>

      <section className="container-x mx-auto max-w-7xl py-20">
        <div className="rounded-3xl bg-secondary text-white p-10 md:p-14 grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-3 size-32 rounded-full gradient-brand grid place-items-center text-primary-foreground font-display text-4xl font-bold shadow-brand">EA</div>
          <div className="md:col-span-9">
            <div className="text-xs uppercase tracking-[0.22em] text-primary font-semibold">
              {lang === "fr" ? "Mot du Représentant" : "Word from the Representative"}
            </div>
            <blockquote className="mt-3 font-display text-xl md:text-2xl leading-snug">
              {lang === "fr"
                ? "« Tout ce qui se fait pour la Jeunesse, sans la Jeunesse, est contre la Jeunesse. La jeunesse représente le pilier de toute nation. »"
                : "\"Anything done for Youth without Youth is done against Youth. Young people are the cornerstone of every nation.\""}
            </blockquote>
            <div className="mt-5 text-sm">
              <div className="font-semibold">Elvis ADJAHOUNGBA</div>
              <div className="text-white/60">{lang === "fr" ? "Responsable des Programmes Jeunesse" : "Youth Program Manager"}</div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
