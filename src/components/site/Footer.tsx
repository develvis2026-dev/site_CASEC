import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import logo from "@/assets/logo.png";
import { Facebook, Linkedin, Youtube, Instagram, Twitter, Mail, MapPin } from "lucide-react";

const socials = [
  { href: "https://web.facebook.com/casec.acsac/", icon: Facebook, label: "Facebook" },
  { href: "https://www.linkedin.com/company/casec-acsac/", icon: Linkedin, label: "LinkedIn" },
  { href: "https://www.youtube.com/channel/UChFNCqRmOlZ2I_4xCTlVBfw", icon: Youtube, label: "YouTube" },
  { href: "https://www.instagram.com/casec.acsac/", icon: Instagram, label: "Instagram" },
  { href: "https://twitter.com/casec_acsac", icon: Twitter, label: "Twitter" },
];

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="mt-32 gradient-dark text-white">
      <div className="container-x mx-auto max-w-7xl py-16 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-3">
            <img src={logo} alt="CASEC | ACSAC" className="h-12 w-12 object-contain bg-white rounded-full p-1" width={48} height={48} />
            <div>
              <div className="font-display text-xl font-bold">CASEC <span className="text-primary">|</span> ACSAC</div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-white/60">Cotonou · Bénin</div>
            </div>
          </div>
          <p className="mt-5 text-sm text-white/70 max-w-md leading-relaxed">{t("footer.tagline")}</p>
          <div className="mt-6 space-y-2 text-sm text-white/80">
            <div className="flex items-center gap-2"><MapPin className="size-4 text-primary" /><span>{t("footer.address")}</span></div>
            <div className="flex items-center gap-2"><Mail className="size-4 text-primary" /><span>contact@casec-acsac.org</span></div>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">{t("footer.explore")}</div>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/about" className="hover:text-primary transition">{t("nav.about")}</Link></li>
            <li><Link to="/programs" className="hover:text-primary transition">{t("nav.programs")}</Link></li>
            <li><Link to="/impact" className="hover:text-primary transition">{t("nav.impact")}</Link></li>
            <li><Link to="/media" className="hover:text-primary transition">{t("nav.media")}</Link></li>
            <li><Link to="/partners" className="hover:text-primary transition">{t("nav.partners")}</Link></li>
            <li><Link to="/get-involved" className="hover:text-primary transition">{t("nav.involved")}</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-4">
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">{t("footer.follow")}</div>
          <div className="mt-4 flex flex-wrap gap-2">
            {socials.map(({ href, icon: Icon, label }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}
                 className="size-10 rounded-full bg-white/5 hover:bg-primary hover:text-primary-foreground border border-white/10 grid place-items-center transition">
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x mx-auto max-w-7xl py-5 text-xs text-white/50 flex flex-wrap justify-between gap-2">
          <div>© {new Date().getFullYear()} CASEC | ACSAC. {t("footer.rights")}</div>
          <div>contact@casec-acsac.org</div>
        </div>
      </div>
    </footer>
  );
}
