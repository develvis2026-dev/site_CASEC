import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Layout, PageHeader } from "@/components/site/Layout";
import { useI18n } from "@/lib/i18n";
import { translations } from "@/lib/translations";
import { useDynamicMeta } from "@/lib/use-dynamic-meta";
import { HandHeart, HeartHandshake, Briefcase, Users, Handshake, GraduationCap, Mail, ArrowRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/get-involved")({
  head: () => ({
    meta: [
      { title: translations.fr["meta.involved.title"] },
      { name: "description", content: translations.fr["meta.involved.description"] },
      { property: "og:title", content: translations.fr["meta.involved.title"] },
      { property: "og:url", content: "/get-involved" },
    ],
    links: [{ rel: "canonical", href: "/get-involved" }],
  }),
  component: InvolvedPage,
});

const EMAIL = "contact@casec-acsac.org";

type Action = {
  key: string;
  icon: typeof HandHeart;
  fr: { title: string; desc: string; cta: string };
  en: { title: string; desc: string; cta: string };
  subject: string;
};

const actions: Action[] = [
  {
    key: "volunteer",
    icon: HandHeart,
    fr: { title: "Bénévolat", desc: "Donnez de votre temps et de vos compétences pour soutenir nos forums, ateliers et projets communautaires au Bénin et en Afrique.", cta: "Postuler comme bénévole" },
    en: { title: "Volunteer", desc: "Give your time and skills to support our forums, workshops and community projects across Benin and Africa.", cta: "Apply as a volunteer" },
    subject: "Candidature Bénévolat / Volunteer application",
  },
  {
    key: "donate",
    icon: HeartHandshake,
    fr: { title: "Faire un don", desc: "Soutenez financièrement nos programmes : Forum YSD, Youth Talks, E-Learning Center, Glocal Empowerment Program. Chaque contribution démultiplie l'impact.", cta: "Nous écrire pour donner" },
    en: { title: "Donate", desc: "Financially support our programs: YSD Forum, Youth Talks, E-Learning Center, Glocal Empowerment Program. Every contribution multiplies impact.", cta: "Write to us to donate" },
    subject: "Don / Donation to CASEC | ACSAC",
  },
  {
    key: "intern",
    icon: GraduationCap,
    fr: { title: "Stage", desc: "Rejoignez notre équipe pour un stage en gestion de projet, communication, plaidoyer ODD ou ingénierie pédagogique du E-Learning Center.", cta: "Envoyer ma candidature" },
    en: { title: "Internship", desc: "Join our team for an internship in project management, communications, SDG advocacy or learning design at the E-Learning Center.", cta: "Send my application" },
    subject: "Candidature Stage / Internship application",
  },
  {
    key: "youth",
    icon: Users,
    fr: { title: "Rejoindre CASEC Jeunes", desc: "Devenez Représentant·e Jeune CASEC dans votre pays ou ville et portez la voix de la jeunesse africaine dans les politiques locales et continentales.", cta: "Rejoindre le réseau" },
    en: { title: "Join CASEC Youth", desc: "Become a CASEC Youth Representative in your country or city and bring African youth voices into local and continental policy.", cta: "Join the network" },
    subject: "Adhésion CASEC Jeunes / CASEC Youth membership",
  },
  {
    key: "partner",
    icon: Handshake,
    fr: { title: "Devenir partenaire", desc: "Institutions, entreprises, fondations ou ONG : co-construisons des programmes à fort impact pour la jeunesse africaine et les ODD.", cta: "Proposer un partenariat" },
    en: { title: "Become a partner", desc: "Institutions, companies, foundations or NGOs: let's co-build high-impact programs for African youth and the SDGs.", cta: "Propose a partnership" },
    subject: "Proposition de partenariat / Partnership proposal",
  },
  {
    key: "career",
    icon: Briefcase,
    fr: { title: "Carrières", desc: "Découvrez les opportunités de carrière au sein du CASEC | ACSAC : programmes, opérations, levée de fonds et représentations pays.", cta: "Postuler à une offre" },
    en: { title: "Careers", desc: "Explore career opportunities at CASEC | ACSAC: programs, operations, fundraising and country representations.", cta: "Apply for a role" },
    subject: "Candidature Carrières / Career application",
  },
];

function InvolvedPage() {
  const { t, lang } = useI18n();
  useDynamicMeta("meta.involved.title", "meta.involved.description");
  const [open, setOpen] = useState<Action | null>(null);

  return (
    <Layout>
      <PageHeader eyebrow={t("nav.involved")} title={t("page.involved.title")} lead={t("page.involved.lead")} />
      <section className="container-x mx-auto max-w-7xl py-20 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {actions.map((a) => {
          const Icon = a.icon;
          const item = lang === "fr" ? a.fr : a.en;
          return (
            <button
              key={a.key}
              onClick={() => setOpen(a)}
              className="text-left p-8 rounded-3xl border border-border bg-card hover:border-primary/40 hover:shadow-soft transition group"
            >
              <div className="size-12 rounded-2xl gradient-brand grid place-items-center text-primary-foreground shadow-brand mb-5 group-hover:scale-105 transition">
                <Icon className="size-5" />
              </div>
              <div className="font-display text-xl font-semibold">{item.title}</div>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                {lang === "fr" ? "En savoir plus" : "Learn more"} <ArrowRight className="size-3.5" />
              </div>
            </button>
          );
        })}
      </section>

      <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent className="max-w-lg">
          {open && (() => {
            const item = lang === "fr" ? open.fr : open.en;
            const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(open.subject)}`;
            return (
              <>
                <DialogHeader>
                  <div className="size-12 rounded-2xl gradient-brand grid place-items-center text-primary-foreground shadow-brand mb-3">
                    <open.icon className="size-5" />
                  </div>
                  <DialogTitle className="font-display text-2xl">{item.title}</DialogTitle>
                  <DialogDescription className="text-base leading-relaxed pt-2">{item.desc}</DialogDescription>
                </DialogHeader>
                <div className="text-sm text-muted-foreground">
                  {lang === "fr"
                    ? "Écrivez-nous directement ou utilisez notre formulaire de contact."
                    : "Email us directly or use our contact form."}
                  <div className="mt-2 font-mono text-xs text-foreground">{EMAIL}</div>
                </div>
                <DialogFooter className="gap-2 sm:gap-2">
                  <Button asChild variant="outline">
                    <Link to="/contact" onClick={() => setOpen(null)}>
                      {lang === "fr" ? "Formulaire de contact" : "Contact form"}
                    </Link>
                  </Button>
                  <Button asChild>
                    <a href={mailto}>
                      <Mail className="size-4" /> {item.cta}
                    </a>
                  </Button>
                </DialogFooter>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
