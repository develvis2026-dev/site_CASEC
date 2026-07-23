import { Trash2, Plus, ChevronDown, ChevronUp, X } from "lucide-react";
import { useState } from "react";
import { FileDropzone } from "@/components/admin/FileDropzone";

// "images" (pluriel) = tableau d'URLs, ex. Activités.images[] — toutes les autres valeurs
// de type sont des chaînes simples. "select" = liste déroulante à choix fixes (ex. type
// texte/vidéo d'un témoignage), fournir `options`. "file" = chemin statique tapé à la main
// (ex. /documents/x.pdf), à la différence de "pdf" qui envoie le fichier vers R2.
export type ChampType = "text" | "textarea" | "date" | "url" | "image" | "pdf" | "images" | "select" | "file";
export type ChampDef = {
  cle: string;
  label: string;
  type: ChampType;
  options?: { valeur: string; label: string }[];
};

// Un seul éditeur générique piloté par une liste de champs, réutilisé pour les 6 modules
// (activités, témoignages, actualités, programmes, rapports, galerie) au lieu de 6 formulaires
// copiés-collés. `item` est un Record générique : chaque module a ses propres clés, mais la
// mécanique liste + ajouter + éditer + supprimer est strictement identique partout.
export function ModuleEditor<T extends { id: string }>({
  champs,
  items,
  onChange,
  nouveauVide,
  titreItem,
}: {
  champs: ChampDef[];
  items: T[];
  onChange: (items: T[]) => void;
  nouveauVide: () => T;
  titreItem: (item: T) => string;
}) {
  const [ouvert, setOuvert] = useState<string | null>(null);

  function ajouter() {
    const item = nouveauVide();
    onChange([item, ...items]);
    setOuvert(item.id);
  }

  function supprimer(id: string) {
    onChange(items.filter((i) => i.id !== id));
  }

  function mettreAJour(id: string, cle: string, valeur: string | string[]) {
    onChange(items.map((i) => (i.id === id ? { ...i, [cle]: valeur } : i)));
  }

  return (
    <div className="space-y-4">
      <button
        onClick={ajouter}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold gradient-brand text-primary-foreground shadow-brand"
      >
        <Plus className="size-4" /> Ajouter
      </button>

      {items.length === 0 && (
        <p className="text-sm text-muted-foreground py-6 text-center border border-dashed border-border rounded-3xl">
          Aucun élément pour l'instant.
        </p>
      )}

      <div className="space-y-3">
        {items.map((item) => {
          const estOuvert = ouvert === item.id;
          return (
            <div key={item.id} className="rounded-3xl border border-border bg-card overflow-hidden">
              <div className="flex items-center justify-between gap-3 p-4">
                <button
                  onClick={() => setOuvert(estOuvert ? null : item.id)}
                  className="flex-1 flex items-center gap-2 text-left font-semibold truncate"
                >
                  {estOuvert ? <ChevronUp className="size-4 shrink-0" /> : <ChevronDown className="size-4 shrink-0" />}
                  <span className="truncate">{titreItem(item) || "(sans titre)"}</span>
                </button>
                <button
                  onClick={() => supprimer(item.id)}
                  aria-label="Supprimer"
                  className="shrink-0 size-9 rounded-lg grid place-items-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>

              {estOuvert && (
                <div className="px-4 pb-4 space-y-4 border-t border-border pt-4">
                  {champs.map((champ) => (
                    <div key={champ.cle}>
                      <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1.5 font-semibold">
                        {champ.label}
                      </label>
                      {champ.type === "images" ? (
                        <ImagesMultiples
                          valeurs={((item as Record<string, unknown>)[champ.cle] as string[]) ?? []}
                          onChange={(v) => mettreAJour(item.id, champ.cle, v)}
                        />
                      ) : (
                        <Champ
                          def={champ}
                          valeur={String((item as Record<string, unknown>)[champ.cle] ?? "")}
                          onChange={(v) => mettreAJour(item.id, champ.cle, v)}
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ImagesMultiples({ valeurs, onChange }: { valeurs: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="space-y-2">
      {valeurs.map((url, i) => (
        <div key={i} className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-background px-4 py-2.5 text-sm">
          <span className="truncate text-muted-foreground">{url.split("/").pop()}</span>
          <button
            type="button"
            onClick={() => onChange(valeurs.filter((_, idx) => idx !== i))}
            aria-label="Retirer cette image"
            className="shrink-0 text-muted-foreground hover:text-destructive transition"
          >
            <X className="size-4" />
          </button>
        </div>
      ))}
      <FileDropzone value="" kind="image" onChange={(url) => onChange([...valeurs, url])} />
    </div>
  );
}

function Champ({ def, valeur, onChange }: { def: ChampDef; valeur: string; onChange: (v: string) => void }) {
  const classeInput =
    "w-full px-4 py-2.5 rounded-2xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40";

  if (def.type === "textarea") {
    return <textarea rows={4} value={valeur} onChange={(e) => onChange(e.target.value)} className={classeInput} />;
  }
  if (def.type === "image" || def.type === "pdf") {
    return <FileDropzone value={valeur} onChange={onChange} kind={def.type} />;
  }
  if (def.type === "date") {
    return <input type="date" value={valeur} onChange={(e) => onChange(e.target.value)} className={classeInput} />;
  }
  if (def.type === "url") {
    return <input type="url" value={valeur} onChange={(e) => onChange(e.target.value)} className={classeInput} placeholder="https://" />;
  }
  if (def.type === "file") {
    return <input type="text" value={valeur} onChange={(e) => onChange(e.target.value)} className={classeInput} placeholder="/documents/fichier.pdf" />;
  }
  if (def.type === "select") {
    return (
      <select value={valeur} onChange={(e) => onChange(e.target.value)} className={classeInput}>
        {def.options?.map((o) => (
          <option key={o.valeur} value={o.valeur}>
            {o.label}
          </option>
        ))}
      </select>
    );
  }
  return <input type="text" value={valeur} onChange={(e) => onChange(e.target.value)} className={classeInput} />;
}
