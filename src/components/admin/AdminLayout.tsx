import { useEffect, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  BarChart3,
  Handshake,
  CalendarDays,
  MessageSquareQuote,
  Newspaper,
  Layers,
  FileText,
  Images,
  FolderKanban,
  LogOut,
  Menu,
  X,
  Moon,
  Sun,
  Sparkles,
  HelpCircle,
  Settings,
} from "lucide-react";
import defaultLogo from "@/assets/logo.png";

export type AdminSection =
  | "dashboard"
  | "statistiques"
  | "partenaires"
  | "activites"
  | "temoignages"
  | "actualites"
  | "programmes"
  | "rapports"
  | "galeries"
  | "mediatheque"
  | "parametres";

type MenuItem = { key: AdminSection; label: string; icon: typeof LayoutDashboard };

const MENU: MenuItem[] = [
  { key: "dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { key: "statistiques", label: "Statistiques", icon: BarChart3 },
  { key: "partenaires", label: "Partenaires", icon: Handshake },
  { key: "activites", label: "Activités", icon: CalendarDays },
  { key: "temoignages", label: "Témoignages", icon: MessageSquareQuote },
  { key: "actualites", label: "Actualités", icon: Newspaper },
  { key: "programmes", label: "Programmes", icon: Layers },
  { key: "rapports", label: "Rapports", icon: FileText },
  { key: "galeries", label: "Galeries", icon: Images },
  { key: "mediatheque", label: "Médiathèque", icon: FolderKanban },
  { key: "parametres", label: "Paramètres", icon: Settings },
];

export type ApercuItem = { id: string; titre: string; categorie: string };
export type QuickAction = "activite" | "actualite" | "partenaire";

type AdminLayoutProps = {
  section: AdminSection;
  onSectionChange: (section: AdminSection) => void;
  onLogout: () => void;
  onQuickAction: (action: QuickAction) => void;
  apercu: ApercuItem[];
  statsClefs: { activites: number; partenaires: number; rapports: number };
  children: ReactNode;
};

export function AdminLayout({
  section,
  onSectionChange,
  onLogout,
  onQuickAction,
  apercu,
  statsClefs,
  children,
}: AdminLayoutProps) {
  const [sidebarOuverte, setSidebarOuverte] = useState(false);
  const [tribuneOuverte, setTribuneOuverte] = useState(false);
  const [sombre, setSombre] = useState(false);

  useEffect(() => {
    const stocke = localStorage.getItem("admin_theme");
    const actif = stocke === "dark";
    setSombre(actif);
    document.documentElement.classList.toggle("dark", actif);
  }, []);

  function basculerTheme() {
    const nouveau = !sombre;
    setSombre(nouveau);
    document.documentElement.classList.toggle("dark", nouveau);
    localStorage.setItem("admin_theme", nouveau ? "dark" : "light");
  }

  function choisirSection(s: AdminSection) {
    onSectionChange(s);
    setSidebarOuverte(false);
  }

  return (
    <div className="min-h-screen bg-muted/40">
      <header className="fixed top-0 inset-x-0 z-40 h-16 bg-card border-b border-border flex items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOuverte(true)}
            className="lg:hidden p-2 -ml-2 text-muted-foreground"
            aria-label="Ouvrir le menu"
          >
            <Menu className="size-5" />
          </button>
          <img src={defaultLogo} alt="CASEC | ACSAC" className="size-9 object-contain" />
          <div className="font-display font-bold leading-tight">
            <span className="hidden sm:inline">CASEC | ACSAC — </span>Administration
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={basculerTheme}
            aria-label="Basculer le thème"
            className="size-9 rounded-full border border-border grid place-items-center text-muted-foreground hover:text-foreground transition"
          >
            {sombre ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
          <span className="hidden sm:inline text-sm font-medium text-muted-foreground">Admin CASEC</span>
          <button
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 h-9 rounded-full text-sm font-semibold border border-border hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition"
          >
            <LogOut className="size-4" />
            <span className="hidden sm:inline">Déconnexion</span>
          </button>
        </div>
      </header>

      {sidebarOuverte && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOuverte(false)} />
          <Sidebar section={section} onChoose={choisirSection} onLogout={onLogout} className="relative w-64 h-full" />
          <button
            onClick={() => setSidebarOuverte(false)}
            className="absolute top-4 right-[-48px] size-9 rounded-full bg-card grid place-items-center text-foreground"
            aria-label="Fermer le menu"
          >
            <X className="size-5" />
          </button>
        </div>
      )}

      <div className="pt-16 lg:pl-64 lg:pr-[300px]">
        <Sidebar section={section} onChoose={choisirSection} onLogout={onLogout} className="hidden lg:flex fixed top-16 left-0 bottom-0 w-64" />

        <main className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto lg:mx-0">{children}</main>

        <button
          onClick={() => setTribuneOuverte(true)}
          className="lg:hidden fixed bottom-6 right-6 z-30 size-12 rounded-full gradient-brand text-primary-foreground shadow-brand grid place-items-center"
          aria-label="Ouvrir l'espace Tribune"
        >
          <Sparkles className="size-5" />
        </button>

        {tribuneOuverte && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setTribuneOuverte(false)} />
            <div className="absolute right-0 top-0 bottom-0 w-[300px] max-w-[85vw] bg-card overflow-y-auto">
              <div className="p-4 flex justify-end">
                <button onClick={() => setTribuneOuverte(false)} aria-label="Fermer" className="text-muted-foreground">
                  <X className="size-5" />
                </button>
              </div>
              <Tribune apercu={apercu} statsClefs={statsClefs} onQuickAction={onQuickAction} />
            </div>
          </div>
        )}

        <aside className="hidden lg:block fixed top-16 right-0 bottom-0 w-[300px] border-l border-border bg-card overflow-y-auto">
          <Tribune apercu={apercu} statsClefs={statsClefs} onQuickAction={onQuickAction} />
        </aside>
      </div>
    </div>
  );
}

function Sidebar({
  section,
  onChoose,
  className,
}: {
  section: AdminSection;
  onChoose: (s: AdminSection) => void;
  onLogout: () => void;
  className?: string;
}) {
  return (
    <nav className={`flex-col bg-secondary text-secondary-foreground ${className ?? ""}`}>
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {MENU.map(({ key, label, icon: Icon }) => {
          const actif = section === key;
          return (
            <button
              key={key}
              onClick={() => onChoose(key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                actif
                  ? "bg-secondary-foreground/10 text-secondary-foreground"
                  : "text-secondary-foreground/70 hover:bg-secondary-foreground/5 hover:text-secondary-foreground"
              }`}
            >
              <Icon className="size-4 shrink-0" />
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function Tribune({
  apercu,
  statsClefs,
  onQuickAction,
}: {
  apercu: ApercuItem[];
  statsClefs: { activites: number; partenaires: number; rapports: number };
  onQuickAction: (action: QuickAction) => void;
}) {
  return (
    <div className="p-5 space-y-6">
      <div>
        <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-3">
          Actions rapides
        </div>
        <div className="space-y-2">
          <button
            onClick={() => onQuickAction("activite")}
            className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold gradient-brand text-primary-foreground shadow-brand"
          >
            + Nouvelle Activité
          </button>
          <button
            onClick={() => onQuickAction("actualite")}
            className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold border border-border hover:bg-muted transition"
          >
            + Nouvelle Actualité
          </button>
          <button
            onClick={() => onQuickAction("partenaire")}
            className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold border border-border hover:bg-muted transition"
          >
            + Nouveau Partenaire
          </button>
        </div>
      </div>

      <div className="p-4 rounded-2xl border border-border bg-background">
        <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-3">Aperçu</div>
        {apercu.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucune publication pour l'instant.</p>
        ) : (
          <ul className="space-y-2.5">
            {apercu.map((item) => (
              <li key={item.id} className="text-sm">
                <Badge>{item.categorie}</Badge>
                <div className="mt-1 font-medium truncate">{item.titre || "(sans titre)"}</div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="p-4 rounded-2xl border border-border bg-background">
        <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-3">
          Statistiques clés
        </div>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Activités</dt>
            <dd className="font-semibold">{statsClefs.activites}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Partenaires</dt>
            <dd className="font-semibold">{statsClefs.partenaires}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Rapports</dt>
            <dd className="font-semibold">{statsClefs.rapports}</dd>
          </div>
        </dl>
      </div>

      <div className="p-4 rounded-2xl border border-border bg-background">
        <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-3">Aide</div>
        <a
          href="mailto:contact@casec-acsac.org"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
        >
          <HelpCircle className="size-4" /> Besoin d'aide ?
        </a>
      </div>
    </div>
  );
}

export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary">
      {children}
    </span>
  );
}
