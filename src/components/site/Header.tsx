import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import logo from "@/assets/logo.png";
import { Menu, X } from "lucide-react";

const navItems = [
  { to: "/about", key: "nav.about" as const },
  { to: "/programs", key: "nav.programs" as const },
  { to: "/impact", key: "nav.impact" as const },
  { to: "/media", key: "nav.media" as const },
  { to: "/partners", key: "nav.partners" as const },
  { to: "/get-involved", key: "nav.involved" as const },
  { to: "/contact", key: "nav.contact" as const },
];

export function Header() {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-background/80 border-b border-border/60">
      <div className="container-x mx-auto max-w-7xl flex items-center justify-between h-18 py-3">
        <Link to="/" className="flex items-center gap-3 group" onClick={() => setOpen(false)}>
          <img src={logo} alt="CASEC | ACSAC" className="h-11 w-11 object-contain" width={44} height={44} />
          <div className="leading-tight">
            <div className="font-display font-bold text-base tracking-tight">CASEC <span className="text-primary">|</span> ACSAC</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground hidden sm:block">African Center · Benin</div>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-7">
          {navItems.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="text-sm font-medium text-ink-soft hover:text-primary transition-colors"
              activeProps={{ className: "text-primary" }}
            >
              {t(n.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="flex items-center text-xs font-semibold rounded-full border border-border overflow-hidden">
            <button
              onClick={() => setLang("fr")}
              className={`px-2.5 py-1 transition ${lang === "fr" ? "bg-primary text-primary-foreground" : "text-ink-soft hover:bg-muted"}`}
              aria-pressed={lang === "fr"}
            >FR</button>
            <button
              onClick={() => setLang("en")}
              className={`px-2.5 py-1 transition ${lang === "en" ? "bg-primary text-primary-foreground" : "text-ink-soft hover:bg-muted"}`}
              aria-pressed={lang === "en"}
            >EN</button>
          </div>
          <Link
            to="/get-involved"
            className="hidden md:inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold gradient-brand text-primary-foreground shadow-brand hover:opacity-95 transition"
          >
            {t("nav.donate")}
          </Link>
          <button className="lg:hidden p-2" onClick={() => setOpen((o) => !o)} aria-label="menu">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-border bg-background">
          <nav className="container-x mx-auto max-w-7xl py-4 flex flex-col gap-1">
            {navItems.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="py-2 text-sm font-medium text-ink-soft"
                activeProps={{ className: "text-primary" }}
              >{t(n.key)}</Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
