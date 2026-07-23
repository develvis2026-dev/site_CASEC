import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { adminLogin, adminLogout } from "@/lib/admin.server";
import { Button } from "@/components/ui/button";
import { PasswordChangeForm } from "@/components/admin/PasswordChangeForm";
import { Dashboard } from "./dashboard";

// Route orpheline unique : jamais liée depuis Header/Footer, bloquée aux robots via
// robots.txt. Login et dashboard vivent dans le même composant, sur la même URL /admin —
// pas de /admin/login séparé.
export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [{ name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminPage,
});

type Statut = "verification" | "deconnecte" | "doit_changer_mdp" | "connecte";

function AdminPage() {
  // "verification" le temps de lire sessionStorage au montage (jamais côté serveur, donc
  // toujours "verification" en SSR) — évite un flash formulaire→dashboard au premier rendu.
  const [statut, setStatut] = useState<Statut>("verification");

  useEffect(() => {
    setStatut(sessionStorage.getItem("admin_token") ? "connecte" : "deconnecte");
  }, []);

  function seDeconnecter() {
    const token = sessionStorage.getItem("admin_token");
    sessionStorage.clear();
    // Révoque la session côté Supabase avant de quitter la page — best-effort (voir
    // admin.server.ts), le nettoyage local ci-dessus déconnecte déjà l'utilisateur quoi
    // qu'il arrive.
    if (token) {
      adminLogout({ data: { token } }).catch(() => {});
    }
    window.location.href = "/admin";
  }

  if (statut === "verification") {
    return <div className="min-h-screen grid place-items-center text-muted-foreground">Chargement…</div>;
  }

  if (statut === "doit_changer_mdp") {
    const token = sessionStorage.getItem("admin_token") ?? "";
    return (
      <div className="min-h-screen grid place-items-center bg-muted/40 px-4">
        <div className="w-full max-w-sm p-8 rounded-3xl border border-border bg-card space-y-5">
          <div>
            <div className="font-display text-xl font-bold">CASEC | ACSAC</div>
            <div className="text-sm text-muted-foreground">
              Première connexion — choisis un nouveau mot de passe pour continuer.
            </div>
          </div>
          <PasswordChangeForm token={token} submitLabel="Continuer" onSuccess={() => setStatut("connecte")} />
        </div>
      </div>
    );
  }

  if (statut === "connecte") {
    return <Dashboard onLogout={seDeconnecter} />;
  }

  return (
    <LoginForm onSuccess={(mustChangePassword) => setStatut(mustChangePassword ? "doit_changer_mdp" : "connecte")} />
  );
}

function LoginForm({ onSuccess }: { onSuccess: (mustChangePassword: boolean) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [erreur, setErreur] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    const result = await adminLogin({ data: { email, password } });
    if (result.ok) {
      sessionStorage.setItem("admin_token", result.token);
      onSuccess(result.mustChangePassword);
    } else {
      setStatus("error");
      setErreur(result.error);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-muted/40 px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm p-8 rounded-3xl border border-border bg-card space-y-5">
        <div>
          <div className="font-display text-xl font-bold">CASEC | ACSAC</div>
          <div className="text-sm text-muted-foreground">Espace admin</div>
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2 font-semibold">
            E-mail
          </label>
          <input
            type="email"
            required
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-12 px-4 rounded-2xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2 font-semibold">
            Mot de passe
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full h-12 px-4 rounded-2xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
        {status === "error" && (
          <p role="alert" className="text-sm text-destructive font-medium">
            {erreur}
          </p>
        )}
        <Button type="submit" disabled={status === "loading"} className="w-full">
          {status === "loading" ? "Connexion…" : "Se connecter"}
        </Button>
      </form>
    </div>
  );
}
