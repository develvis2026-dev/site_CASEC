import { useState } from "react";
import { uploadFile } from "@/lib/content.server";
import { UploadCloud, X } from "lucide-react";

// Glisser-déposer réutilisé pour tous les champs image/pdf des 6 modules — un seul composant
// d'upload plutôt qu'un par module.
export function FileDropzone({
  value,
  onChange,
  kind,
}: {
  value: string;
  onChange: (url: string) => void;
  kind: "image" | "pdf";
}) {
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [erreur, setErreur] = useState("");

  async function envoyer(fichier: File | undefined) {
    if (!fichier) return;
    const token = sessionStorage.getItem("admin_token");
    if (!token) {
      setErreur("Session expirée, reconnectez-vous.");
      return;
    }
    setUploading(true);
    setErreur("");
    const formData = new FormData();
    formData.append("file", fichier);
    formData.append("type", kind);
    formData.append("token", token);
    try {
      const result = await uploadFile({ data: formData });
      if (result.ok) {
        onChange(result.url);
      } else {
        setErreur(result.error);
      }
    } catch {
      setErreur("Échec de l'envoi.");
    } finally {
      setUploading(false);
    }
  }

  if (value) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-background px-4 py-3 text-sm">
        <span className="truncate text-muted-foreground">{value.split("/").pop()}</span>
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Retirer le fichier"
          className="shrink-0 text-muted-foreground hover:text-destructive transition"
        >
          <X className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          envoyer(e.dataTransfer.files[0]);
        }}
        className={`flex flex-col items-center gap-1.5 rounded-2xl border-2 border-dashed px-4 py-6 text-center text-sm cursor-pointer transition ${
          dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
        }`}
      >
        <UploadCloud className="size-5 text-muted-foreground" />
        <span className="text-muted-foreground">
          {uploading
            ? "Envoi…"
            : `Glisser un fichier ou cliquer (${kind === "pdf" ? "PDF, 20 Mo max" : "image, 10 Mo max"})`}
        </span>
        <input
          type="file"
          accept={kind === "pdf" ? "application/pdf" : "image/*"}
          className="hidden"
          disabled={uploading}
          onChange={(e) => envoyer(e.target.files?.[0])}
        />
      </label>
      {erreur && <p className="mt-1.5 text-xs text-destructive font-medium">{erreur}</p>}
    </div>
  );
}
