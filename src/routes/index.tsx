import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Layout } from "@/components/site/Layout";
import { useI18n } from "@/lib/i18n";
import { translations } from "@/lib/translations";
import { useDynamicMeta } from "@/lib/use-dynamic-meta";
import { StatCard } from "@/components/StatCard";
import { getSiteData } from "@/lib/admin.server";
import { getActivites, getGalerie } from "@/lib/content.server";
import heroImg from "@/assets/casec/photo-1.webp";
import progLeadership from "@/assets/casec/photo-5.webp";
import progEducation from "@/assets/casec/photo-4.webp";
import progCommunity from "@/assets/casec/photo-6.webp";
import { ArrowUpRight, Sparkles, Users, Globe2, GraduationCap, Handshake, Leaf, Megaphone, Heart, Rocket, Network } from "lucide-react";

// Motif de mise en page masonry appliqué par position (cyclique) aux images "accueil" de la
// galerie KV — préserve l'effet visuel d'origine, qui n'a jamais dépendu d'un champ de données.
const SPANS_GALERIE_ACCUEIL = ["col-span-2 row-span-2", "", "", "", "", "row-span-2", "", "", "col-span-2"];

export const Route = createFileRoute("/")({
  loader: async () => {
    const [site, activites, galerie] = await Promise.all([getSiteData(), getActivites(), getGalerie()]);
    return { ...site, activites, galerie };
  },
  head: () => ({
    meta: [
      { title: translations.fr["meta.home.title"] },
      { name: "description", content: translations.fr["meta.home.description"] },
      { property: "og:title", content: translations.fr["meta.home.title"] },
      { property: "og:description", content: translations.fr["meta.home.description"] },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Home,
});

function Home() {
  const { t, lang } = useI18n();
  useDynamicMeta("meta.home.title", "meta.home.description");
  const { stats, activites, galerie } = Route.useLoaderData();
  const galerieAccueil = galerie.filter((g) => g.categorie === "accueil");

  const programs: { icon: typeof Users; key: "leadership"|"education"|"employability"|"sdg"|"community"|"peace"|"digital"|"innovation"|"humanitarian"; img?: string }[] = [
    { icon: Users, key: "leadership", img: progLeadership },
    { icon: GraduationCap, key: "education", img: progEducation },
    { icon: Rocket, key: "employability" },
    { icon: Leaf, key: "sdg" },
    { icon: Handshake, key: "community", img: progCommunity },
    { icon: Heart, key: "peace" },
    { icon: Network, key: "digital" },
    { icon: Sparkles, key: "innovation" },
    { icon: Megaphone, key: "humanitarian" },
  ];

  // Pilotée depuis /admin (module Activités, KV) au lieu d'un tableau en dur — activites.json
  // sert de repli tant que rien n'a été publié. Triée par date ; l'année affichée dans la
  // frise vient de la date complète (le formulaire admin ne demande qu'une seule date).
  const timeline = [...activites]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((a) => ({
      y: a.date.slice(0, 4),
      t: lang === "fr" ? a.titre_fr : a.titre_en,
      d: lang === "fr" ? a.description_fr : a.description_en,
    }));

  return (
    <Layout>
      {/* HERO */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden isolate">
        <div className="absolute inset-0 z-0">
          <img src={heroImg} alt="" className="absolute inset-0 w-full h-full object-cover" width={1920} height={1280} />
          {/* Cinematic dark gradient for legibility — lighter so photo shows through */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {/* Decorative orange glow */}
          <div className="absolute -bottom-32 -left-20 size-[500px] rounded-full bg-primary/30 blur-[120px]" />
          <div className="absolute top-10 right-0 size-[400px] rounded-full bg-primary-glow/20 blur-[120px]" />
        </div>
        <div className="container-x mx-auto max-w-7xl pb-20 pt-28 text-white relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] font-semibold border border-white/25 rounded-full px-4 py-1.5 backdrop-blur-md bg-white/10 text-white">
              <span className="size-1.5 rounded-full bg-primary animate-pulse" />
              {t("hero.eyebrow")}
            </div>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.1 }}
            className="font-display mt-6 max-w-5xl text-4xl sm:text-5xl md:text-7xl font-bold leading-[1.02] tracking-tight text-white drop-shadow-[0_2px_20px_rgba(0,0,0,0.5)]">
            {t("hero.title")}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.25 }}
            className="mt-7 max-w-2xl text-base md:text-lg text-white/85 leading-relaxed">
            {t("hero.subtitle")}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-9 flex flex-wrap gap-3">
            <Link to="/impact" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-semibold text-sm gradient-brand text-primary-foreground shadow-brand hover:scale-[1.02] transition">
              {t("hero.cta1")} <ArrowUpRight className="size-4" />
            </Link>
            <Link to="/partners" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-semibold text-sm bg-primary text-primary-foreground border border-primary hover:bg-primary/90 shadow-brand transition">
              {t("hero.cta2")}
            </Link>
            <Link to="/get-involved" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-semibold text-sm bg-white/10 backdrop-blur-md border border-primary/60 text-primary hover:bg-primary hover:text-primary-foreground transition">
              {t("hero.cta3")} →
            </Link>
          </motion.div>
        </div>
      </section>

      {/* STATS */}
      <section className="container-x mx-auto max-w-7xl py-24">
        <div className="grid lg:grid-cols-12 gap-10 items-end mb-12">
          <div className="lg:col-span-7">
            <div className="text-xs uppercase tracking-[0.22em] text-primary font-semibold">{t("stats.title")}</div>
            <h2 className="mt-3 font-display text-3xl md:text-5xl font-bold leading-tight max-w-2xl">{t("stats.subtitle")}</h2>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <StatCard variant="hero" value={stats.jeunes} label={t("stats.youth")} />
          <StatCard variant="hero" value={stats.pays} label={t("stats.countries")} />
          <StatCard variant="hero" value={stats.programmes} label={t("stats.programs")} suffix="" />
          <StatCard variant="hero" value={stats.ans} label={t("stats.years")} suffix="" />
        </div>
      </section>

      {/* ABOUT */}
      <section className="bg-muted/40 border-y border-border">
        <div className="container-x mx-auto max-w-7xl py-24 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 relative aspect-[4/5] rounded-3xl overflow-hidden shadow-soft">
            <img src={progCommunity} alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" width={1280} height={960} />
            <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/80 to-transparent text-white">
              <div className="text-xs uppercase tracking-widest text-primary">Cotonou · Bénin</div>
              <div className="font-display text-xl mt-1">CASEC Youth Unit, since 2017</div>
            </div>
          </div>
          <div className="lg:col-span-7">
            <div className="text-xs uppercase tracking-[0.22em] text-primary font-semibold">{t("about.eyebrow")}</div>
            <h2 className="mt-3 font-display text-3xl md:text-5xl font-bold leading-tight">{t("about.title")}</h2>
            <p className="mt-6 text-lg text-muted-foreground leading-relaxed">{t("about.body")}</p>
            <Link to="/about" className="mt-8 inline-flex items-center gap-2 font-semibold text-primary hover:gap-3 transition-all">
              {t("about.cta")} <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* PROGRAMS */}
      <section className="container-x mx-auto max-w-7xl py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="text-xs uppercase tracking-[0.22em] text-primary font-semibold">{t("programs.eyebrow")}</div>
            <h2 className="mt-3 font-display text-3xl md:text-5xl font-bold leading-tight max-w-2xl">{t("programs.title")}</h2>
          </div>
          <p className="text-muted-foreground max-w-md">{t("programs.subtitle")}</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {programs.map(({ icon: Icon, key, img }, i) => (
            <motion.article
              key={key}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
              className="group relative bg-card border border-border rounded-3xl p-7 hover:border-primary/40 hover:shadow-soft transition-all overflow-hidden"
            >
              {img && (
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <img src={img} alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" width={1280} height={960} />
                  <div className="absolute inset-0 bg-gradient-to-t from-secondary via-secondary/80 to-secondary/30" />
                </div>
              )}
              <div className="relative">
                <div className="size-12 rounded-2xl gradient-brand grid place-items-center text-primary-foreground mb-5 shadow-brand">
                  <Icon className="size-5" />
                </div>
                <h3 className={`font-display text-xl font-semibold transition-colors ${img ? "group-hover:text-white" : ""}`}>
                  {t(`p.${key}.title` as const)}
                </h3>
                <p className={`mt-2 text-sm leading-relaxed transition-colors ${img ? "text-muted-foreground group-hover:text-white/80" : "text-muted-foreground"}`}>
                  {t(`p.${key}.desc` as const)}
                </p>
                <div className={`mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${img ? "text-primary group-hover:text-primary" : "text-primary"}`}>
                  {t("programs.discover")} <ArrowUpRight className="size-3.5" />
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* ACTIVITIES */}
      <section className="bg-muted/40 border-y border-border">
        <div className="container-x mx-auto max-w-7xl py-24">
          <div className="text-xs uppercase tracking-[0.22em] text-primary font-semibold text-center">
            {lang === "fr" ? "Nos activités" : "Our activities"}
          </div>
          <h2 className="mt-3 font-display text-3xl md:text-5xl font-bold leading-tight text-center">
            {lang === "fr" ? "Découvrez nos programmes et initiatives" : "Discover our programs and initiatives"}
          </h2>
          <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activites.map((activite, i) => {
              const titre = lang === "fr" ? activite.titre_fr : activite.titre_en;
              const description = lang === "fr" ? activite.description_fr : activite.description_en;
              const image = activite.images[0];
              return (
                <motion.article
                  key={activite.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
                  className="group bg-card border border-border rounded-3xl overflow-hidden hover:border-primary/40 hover:shadow-soft transition-all"
                >
                  {image && (
                    <div className="h-48 overflow-hidden">
                      <img src={image} alt={titre} loading="lazy" width={640} height={480} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    </div>
                  )}
                  <div className="p-6">
                    <h3 className="font-display text-xl font-semibold">{titre}</h3>
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed line-clamp-3">{description}</p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* TIMELINE */}
      <section className="bg-secondary text-white">
        <div className="container-x mx-auto max-w-7xl py-24">
          <div className="text-xs uppercase tracking-[0.22em] text-primary font-semibold">{t("timeline.title")}</div>
          <h2 className="mt-3 font-display text-3xl md:text-5xl font-bold max-w-2xl">{t("timeline.subtitle")}</h2>
          <div className="mt-14 relative">
            <div className="absolute left-3 md:left-1/2 top-0 bottom-0 w-px bg-white/15" aria-hidden />
            <div className="space-y-10">
              {timeline.map((it, i) => (
                <motion.div
                  key={it.y}
                  initial={{ opacity: 0, x: i % 2 ? 20 : -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className={`relative md:grid md:grid-cols-2 gap-10 ${i % 2 ? "md:[&>div:first-child]:order-2" : ""}`}
                >
                  <div className="pl-10 md:pl-0 md:pr-10 md:text-right">
                    <div className="font-display text-3xl text-primary font-bold">{it.y}</div>
                    <div className="mt-1 font-semibold text-lg">{it.t}</div>
                    <p className="mt-2 text-sm text-white/65 max-w-md md:ml-auto">{it.d}</p>
                  </div>
                  <div className="hidden md:block" />
                  <div className="absolute left-3 md:left-1/2 top-2 -translate-x-1/2 size-3 rounded-full bg-primary ring-4 ring-secondary" />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>


      {/* GALLERY — In Action */}
      <section className="container-x mx-auto max-w-7xl py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="text-xs uppercase tracking-[0.22em] text-primary font-semibold">{lang === "fr" ? "En action" : "In Action"}</div>
            <h2 className="mt-3 font-display text-3xl md:text-5xl font-bold leading-tight max-w-2xl">
              {lang === "fr" ? "Des moments qui transforment l'Afrique" : "Moments shaping Africa"}
            </h2>
          </div>
          <p className="text-muted-foreground max-w-md">
            {lang === "fr"
              ? "Forums, dialogues, formations et célébrations culturelles avec la jeunesse africaine."
              : "Forums, dialogues, trainings and cultural celebrations with African youth."}
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[160px] md:auto-rows-[200px] gap-3 md:gap-4">
          {galerieAccueil.map((g, i) => {
            const span = SPANS_GALERIE_ACCUEIL[i % SPANS_GALERIE_ACCUEIL.length];
            const titre = lang === "fr" ? g.titre_fr : g.titre_en;
            return (
              <motion.div
                key={g.id}
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: (i % 4) * 0.05 }}
                className={`relative overflow-hidden rounded-2xl bg-muted group ${span}`}
              >
                <img src={g.image} alt={titre} loading="lazy" width={1280} height={960} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition" />
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="container-x mx-auto max-w-7xl py-24">
        <div className="relative overflow-hidden rounded-[2rem] gradient-brand p-10 md:p-16 text-primary-foreground shadow-brand">
          <div className="absolute -top-20 -right-20 size-72 rounded-full bg-white/15 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 size-96 rounded-full bg-black/10 blur-3xl" />
          <div className="relative max-w-3xl">
            <h2 className="font-display text-3xl md:text-5xl font-bold leading-tight">{t("cta.title")}</h2>
            <p className="mt-5 text-base md:text-lg text-primary-foreground/90 max-w-xl">{t("cta.subtitle")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/partners" className="px-6 py-3.5 rounded-full bg-secondary text-white text-sm font-semibold hover:bg-secondary/90 transition">{t("cta.partner")}</Link>
              <Link to="/get-involved" className="px-6 py-3.5 rounded-full bg-white text-secondary text-sm font-semibold hover:bg-white/90 transition">{t("cta.donate")}</Link>
            </div>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="container-x mx-auto max-w-7xl pb-12">
        <div className="border border-border rounded-3xl p-8 md:p-12 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <div className="flex items-center gap-2 text-primary"><Globe2 className="size-5" /><span className="text-xs uppercase tracking-[0.22em] font-semibold">Newsletter</span></div>
            <h3 className="mt-3 font-display text-2xl md:text-3xl font-bold leading-tight">{t("newsletter.title")}</h3>
            <p className="mt-2 text-muted-foreground">{t("newsletter.subtitle")}</p>
          </div>
          <form className="flex flex-col sm:flex-row gap-3" onSubmit={(e) => { e.preventDefault(); }}>
            <input type="email" required placeholder={t("newsletter.placeholder")}
              className="flex-1 h-12 px-5 rounded-full border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
            <button className="h-12 px-7 rounded-full gradient-brand text-primary-foreground font-semibold text-sm shadow-brand">{t("newsletter.cta")}</button>
          </form>
        </div>
      </section>
    </Layout>
  );
}
