import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Layout, PageHeader } from "@/components/site/Layout";
import { useI18n } from "@/lib/i18n";
import { translations } from "@/lib/translations";
import { useDynamicMeta } from "@/lib/use-dynamic-meta";
import { submitContactForm } from "@/lib/contact.server";
import { Mail, MapPin, MessageCircle, Loader2, CircleAlert } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: translations.fr["meta.contact.title"] },
      { name: "description", content: translations.fr["meta.contact.description"] },
      { property: "og:title", content: translations.fr["meta.contact.title"] },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

type Status = "idle" | "loading" | "success" | "error";

function ContactPage() {
  const { t } = useI18n();
  useDynamicMeta("meta.contact.title", "meta.contact.description");
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setStatus("loading");
    try {
      const result = await submitContactForm({
        data: {
          name: String(fd.get("name") ?? ""),
          email: String(fd.get("email") ?? ""),
          subject: String(fd.get("subject") ?? ""),
          message: String(fd.get("message") ?? ""),
        },
      });
      if (result.ok) {
        setStatus("success");
        form.reset();
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <Layout>
      <PageHeader eyebrow={t("nav.contact")} title={t("page.contact.title")} lead={t("page.contact.lead")} />
      <section className="container-x mx-auto max-w-7xl py-20 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          <a href="mailto:contact@casec-acsac.org" className="flex items-start gap-4 p-6 rounded-2xl border border-border bg-card hover:border-primary/40 transition">
            <div className="size-11 rounded-xl gradient-brand grid place-items-center text-primary-foreground shadow-brand"><Mail className="size-5" /></div>
            <div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Email</div>
              <div className="font-semibold mt-1">contact@casec-acsac.org</div>
            </div>
          </a>
          <div className="flex items-start gap-4 p-6 rounded-2xl border border-border bg-card">
            <div className="size-11 rounded-xl gradient-brand grid place-items-center text-primary-foreground shadow-brand"><MapPin className="size-5" /></div>
            <div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Adresse</div>
              <div className="font-semibold mt-1">Lom-Nava, Akpakpa</div>
              <div className="text-muted-foreground text-sm">Cotonou, Bénin</div>
            </div>
          </div>
          <a href="https://wa.me/" target="_blank" rel="noreferrer" className="flex items-start gap-4 p-6 rounded-2xl border border-border bg-card hover:border-primary/40 transition">
            <div className="size-11 rounded-xl gradient-brand grid place-items-center text-primary-foreground shadow-brand"><MessageCircle className="size-5" /></div>
            <div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">WhatsApp</div>
              <div className="font-semibold mt-1">Chat with our team</div>
            </div>
          </a>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 p-8 md:p-10 rounded-3xl border border-border bg-card space-y-5">
          <fieldset disabled={status === "loading"} className="space-y-5 disabled:opacity-60">
            <div className="grid md:grid-cols-2 gap-5">
              <Field label={t("contact.name")} name="name" required />
              <Field label={t("contact.email")} type="email" name="email" required />
            </div>
            <Field label={t("contact.subject")} name="subject" />
            <div>
              <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2 font-semibold">{t("contact.message")}</label>
              <textarea name="message" required minLength={10} rows={6} className="w-full px-4 py-3 rounded-2xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/40" />
            </div>
          </fieldset>

          <button
            type="submit"
            disabled={status === "loading"}
            className="inline-flex items-center gap-2 px-7 h-12 rounded-full gradient-brand text-primary-foreground font-semibold text-sm shadow-brand disabled:cursor-not-allowed"
          >
            {status === "loading" && <Loader2 className="size-4 animate-spin" />}
            {status === "loading" ? t("contact.sending") : t("contact.send")}
          </button>

          {status === "success" && (
            <p role="status" className="text-sm text-primary font-medium">{t("contact.sent")}</p>
          )}
          {status === "error" && (
            <p role="alert" className="flex items-start gap-2 text-sm text-destructive font-medium">
              <CircleAlert className="size-4 shrink-0 mt-0.5" /> {t("contact.error")}
            </p>
          )}
        </form>
      </section>
    </Layout>
  );
}

function Field({ label, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <div>
      <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2 font-semibold">{label}</label>
      <input {...rest} className="w-full h-12 px-4 rounded-2xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/40" />
    </div>
  );
}
