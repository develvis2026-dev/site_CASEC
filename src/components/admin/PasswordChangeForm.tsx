import { useState } from "react";
import { changePassword } from "@/lib/admin.server";
import { Button } from "@/components/ui/button";

// Partagé entre le changement forcé (première connexion, voir routes/admin/index.tsx) et le
// changement volontaire (onglet Paramètres du dashboard) — même formulaire, seul le contexte
// d'affichage autour diffère.
export function PasswordChangeForm({
  token,
  submitLabel = "Changer le mot de passe",
  onSuccess,
}: {
  token: string;
  submitLabel?: string;
  onSuccess: () => void;
}) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [erreur, setErreur] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (newPassword.length < 8) {
      setStatus("error");
      setErreur("8 caractères minimum.");
      return;
    }
    if (newPassword !== confirmation) {
      setStatus("error");
      setErreur("Les mots de passe ne correspondent pas.");
      return;
    }
    setStatus("loading");
    const result = await changePassword({ data: { token, newPassword } });
    if (result.ok) {
      onSuccess();
    } else {
      setStatus("error");
      setErreur(result.error);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2 font-semibold">
          Nouveau mot de passe
        </label>
        <input
          type="password"
          required
          minLength={8}
          autoFocus
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full h-12 px-4 rounded-2xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
      </div>
      <div>
        <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2 font-semibold">
          Confirmer le mot de passe
        </label>
        <input
          type="password"
          required
          minLength={8}
          value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)}
          className="w-full h-12 px-4 rounded-2xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
      </div>
      {status === "error" && (
        <p role="alert" className="text-sm text-destructive font-medium">
          {erreur}
        </p>
      )}
      <Button type="submit" disabled={status === "loading"} className="w-full">
        {status === "loading" ? "Enregistrement…" : submitLabel}
      </Button>
    </form>
  );
}
