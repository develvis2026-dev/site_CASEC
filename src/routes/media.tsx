import { createFileRoute } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { useI18n } from "@/lib/i18n";
import { translations } from "@/lib/translations";
import { useDynamicMeta } from "@/lib/use-dynamic-meta";
import { getTemoignages, getRapports, getGalerie } from "@/lib/content.server";
import { Facebook, Linkedin, Youtube, Instagram, Twitter, ExternalLink, Play, FileText, Download } from "lucide-react";
// news timeline moved to /impact


export const Route = createFileRoute("/media")({
  loader: async () => {
    const [temoignages, rapports, galerie] = await Promise.all([getTemoignages(), getRapports(), getGalerie()]);
    return { temoignages, rapports, galerie };
  },
  head: () => ({
    meta: [
      { title: translations.fr["meta.media.title"] },
      { name: "description", content: translations.fr["meta.media.description"] },
      { property: "og:title", content: translations.fr["meta.media.title"] },
      { property: "og:url", content: "/media" },
    ],
    links: [{ rel: "canonical", href: "/media" }],
  }),
  component: MediaPage,
});

const channels = [
  { icon: Facebook, name: "Facebook", href: "https://web.facebook.com/casec.acsac/" },
  { icon: Linkedin, name: "LinkedIn", href: "https://www.linkedin.com/company/casec-acsac/" },
  { icon: Youtube, name: "YouTube", href: "https://www.youtube.com/channel/UChFNCqRmOlZ2I_4xCTlVBfw" },
  { icon: Instagram, name: "Instagram", href: "https://www.instagram.com/casec.acsac/" },
  { icon: Twitter, name: "X · Twitter", href: "https://twitter.com/casec_acsac" },
];

type Video = { id: string; title: string; category: "forums" | "campaigns" };
const videos: Video[] = [
  { id: "v5XaAYFa7TE", title: "CASEC Forum JEDD 2019 — Reportage", category: "forums" },
  { id: "FGtMzHqXg00", title: "Youth and Sustainable Development Forum '19 — Highlights", category: "forums" },
  { id: "ACCe5O8VOXA", title: "Forum Jeunesse et Développement durable", category: "forums" },
  { id: "CouMjXxyHp4", title: "Reportage — Forum Action pour le Développement durable & Jeunesse", category: "forums" },
  { id: "TYouQJew6YA", title: "Forum 2018 — Elvis Adjahoungba", category: "forums" },
  { id: "tI-MN3Q8910", title: "Présentation du Glocal Empowerment Program 2020", category: "campaigns" },
  { id: "eS3TeyHq_b4", title: "7 Steps to Prevent the Spread of COVID-19", category: "campaigns" },
  { id: "jA9AunltaNA", title: "Campagne DrépaLive 2019", category: "campaigns" },
  { id: "1ksn2aNoOLM", title: "Mandela Day Challenge", category: "campaigns" },
];

function MediaPage() {
  const { t, lang } = useI18n();
  useDynamicMeta("meta.media.title", "meta.media.description");
  const { temoignages, rapports, galerie } = Route.useLoaderData();
  const youthTalks = temoignages.filter((tm) => tm.type === "video");
  const photos = galerie.filter((g) => g.categorie === "galerie");
  return (
    <Layout>
      <PageHeader eyebrow={t("nav.media")} title={t("page.media.title")} lead={t("page.media.lead")} />
      <section className="container-x mx-auto max-w-7xl py-20 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {channels.map(({ icon: Icon, name, href }) => (
          <a key={name} href={href} target="_blank" rel="noreferrer" className="group p-8 rounded-3xl border border-border bg-card hover:border-primary/40 hover:shadow-soft transition">
            <div className="flex items-center justify-between">
              <div className="size-12 rounded-2xl gradient-brand grid place-items-center text-primary-foreground shadow-brand"><Icon className="size-5" /></div>
              <ExternalLink className="size-4 text-muted-foreground group-hover:text-primary transition" />
            </div>
            <div className="mt-6 font-display text-xl font-semibold">{name}</div>
            <div className="mt-1 text-sm text-muted-foreground">@casec.acsac</div>
          </a>
        ))}
      </section>

      <section className="container-x mx-auto max-w-7xl pt-20 pb-8">
        <div className="text-xs uppercase tracking-[0.22em] text-primary font-semibold">
          {lang === "fr" ? "Documents à télécharger" : "Downloadable documents"}
        </div>
        <h2 className="mt-3 font-display text-3xl md:text-5xl font-bold leading-tight max-w-3xl">
          {lang === "fr" ? "Rapports & publications" : "Reports & publications"}
        </h2>
        <div className="mt-10 grid md:grid-cols-2 gap-5">
          {rapports.map((r) => {
            const titre = lang === "fr" ? r.titre_fr : r.titre_en;
            const description = lang === "fr" ? r.description_fr : r.description_en;
            return (
              <a key={r.id} href={r.fichier} target="_blank" rel="noreferrer" download className="group flex items-start gap-5 p-6 rounded-3xl border border-border bg-card hover:border-primary/40 hover:shadow-soft transition">
                <div className="size-12 shrink-0 rounded-2xl gradient-brand grid place-items-center text-primary-foreground shadow-brand">
                  <FileText className="size-5" />
                </div>
                <div className="flex-1">
                  <div className="font-display text-lg font-semibold group-hover:text-primary transition">{titre}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{description}</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {r.date} {r.taille && `· ${r.taille}`}
                  </div>
                  <div className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    <Download className="size-4" /> {lang === "fr" ? "Télécharger le PDF" : "Download PDF"}
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      <section className="bg-muted/40 border-y border-border mt-12">
        <div className="container-x mx-auto max-w-7xl py-20">
          <div className="text-xs uppercase tracking-[0.22em] text-primary font-semibold">
            {lang === "fr" ? "Galerie photo" : "Photo gallery"}
          </div>
          <h2 className="mt-3 font-display text-3xl md:text-5xl font-bold leading-tight max-w-3xl">
            {lang === "fr" ? "Le CASEC | ACSAC en images" : "CASEC | ACSAC in pictures"}
          </h2>
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {photos.map((p) => {
              const titre = lang === "fr" ? p.titre_fr : p.titre_en;
              return (
                <figure key={p.id} className="group relative overflow-hidden rounded-3xl bg-card border border-border">
                  <div className="aspect-[4/3] overflow-hidden">
                    <img src={p.image} alt={titre} loading="lazy" width={1280} height={960} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <figcaption className="p-4 text-sm text-muted-foreground">{titre}</figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container-x mx-auto max-w-7xl py-20">
        <div className="flex items-end justify-between flex-wrap gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.22em] text-primary font-semibold">
              {lang === "fr" ? "Vidéos YouTube" : "YouTube videos"}
            </div>
            <h2 className="mt-3 font-display text-3xl md:text-5xl font-bold leading-tight max-w-3xl">
              {lang === "fr" ? "Voix de la jeunesse africaine" : "Voices of African youth"}
            </h2>
          </div>
          <a href="https://www.youtube.com/channel/UChFNCqRmOlZ2I_4xCTlVBfw" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            <Youtube className="size-4" /> {lang === "fr" ? "Voir la chaîne" : "Visit channel"}
          </a>
        </div>

        <div className="mt-14">
          <h3 className="font-display text-xl md:text-2xl font-semibold mb-6">Youth Talks</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {youthTalks.map((tm) => {
              const idVideo = tm.video_url.split("/").pop();
              const titre = `Youth Talks — ${tm.nom} (${tm.pays})`;
              return (
                <a key={tm.id} href={tm.video_url} target="_blank" rel="noreferrer" className="group rounded-3xl overflow-hidden border border-border bg-card hover:border-primary/40 hover:shadow-soft transition">
                  <div className="relative aspect-video overflow-hidden bg-muted">
                    <img src={`https://i.ytimg.com/vi/${idVideo}/hqdefault.jpg`} alt={titre} loading="lazy" width={480} height={360} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 grid place-items-center bg-black/20 group-hover:bg-black/30 transition">
                      <div className="size-14 rounded-full bg-primary text-primary-foreground grid place-items-center shadow-brand">
                        <Play className="size-6 fill-current ml-0.5" />
                      </div>
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="font-semibold leading-snug group-hover:text-primary transition">{titre}</div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>

        {(["forums", "campaigns"] as const).map((cat) => {
          const label = lang === "fr"
            ? { forums: "Forums & événements", campaigns: "Campagnes & initiatives" }[cat]
            : { forums: "Forums & events", campaigns: "Campaigns & initiatives" }[cat];
          const items = videos.filter((v) => v.category === cat);
          return (
            <div key={cat} className="mt-14">
              <h3 className="font-display text-xl md:text-2xl font-semibold mb-6">{label}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map((v) => (
                  <a key={v.id} href={`https://youtu.be/${v.id}`} target="_blank" rel="noreferrer" className="group rounded-3xl overflow-hidden border border-border bg-card hover:border-primary/40 hover:shadow-soft transition">
                    <div className="relative aspect-video overflow-hidden bg-muted">
                      <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt={v.title} loading="lazy" width={480} height={360} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      <div className="absolute inset-0 grid place-items-center bg-black/20 group-hover:bg-black/30 transition">
                        <div className="size-14 rounded-full bg-primary text-primary-foreground grid place-items-center shadow-brand">
                          <Play className="size-6 fill-current ml-0.5" />
                        </div>
                      </div>
                    </div>
                    <div className="p-5">
                      <div className="font-semibold leading-snug group-hover:text-primary transition">{v.title}</div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </Layout>
  );
}

