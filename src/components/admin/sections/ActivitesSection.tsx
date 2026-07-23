import { useState } from "react";
import type { Activite } from "@/lib/content.server";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { FileDropzone } from "@/components/admin/FileDropzone";
import { Plus, Pencil, Trash2 } from "lucide-react";

export function ActivitesSection({
  items,
  onChange,
}: {
  items: Activite[];
  onChange: (items: Activite[]) => void;
}) {
  const [edition, setEdition] = useState<Activite | null>(null);

  function nouveau(): Activite {
    return {
      id: crypto.randomUUID(),
      titre_fr: "",
      titre_en: "",
      description_fr: "",
      description_en: "",
      date: "",
      lieu: "",
      impact_chiffre: "",
      images: [],
    };
  }

  function enregistrer(item: Activite) {
    const existe = items.some((i) => i.id === item.id);
    onChange(existe ? items.map((i) => (i.id === item.id ? item : i)) : [item, ...items]);
    setEdition(null);
  }

  function supprimer(id: string) {
    onChange(items.filter((i) => i.id !== id));
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold">Activités</h1>
        <Button onClick={() => setEdition(nouveau())}>
          <Plus className="size-4" /> Ajouter
        </Button>
      </div>

      <div className="rounded-3xl border border-border bg-card overflow-hidden overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-widest text-muted-foreground">
              <th className="px-5 py-3 font-semibold">Titre</th>
              <th className="px-5 py-3 font-semibold">Date</th>
              <th className="px-5 py-3 font-semibold">Lieu</th>
              <th className="px-5 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-muted-foreground">
                  Aucun élément
                </td>
              </tr>
            )}
            {items.map((item) => (
              <tr key={item.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                <td className="px-5 py-3 font-medium">{item.titre_fr || "(sans titre)"}</td>
                <td className="px-5 py-3 text-muted-foreground">{item.date}</td>
                <td className="px-5 py-3 text-muted-foreground">{item.lieu}</td>
                <td className="px-5 py-3">
                  <div className="flex justify-end gap-1">
                    <button
                      onClick={() => setEdition(item)}
                      aria-label="Modifier"
                      className="size-8 rounded-lg grid place-items-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      onClick={() => supprimer(item.id)}
                      aria-label="Supprimer"
                      className="size-8 rounded-lg grid place-items-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={!!edition} onOpenChange={(v) => !v && setEdition(null)}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          {edition && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {items.some((i) => i.id === edition.id) ? "Modifier l'activité" : "Nouvelle activité"}
                </DialogTitle>
              </DialogHeader>
              <FormulaireActivite item={edition} onChange={setEdition} />
              <DialogFooter>
                <Button variant="outline" onClick={() => setEdition(null)}>
                  Annuler
                </Button>
                <Button onClick={() => enregistrer(edition)}>Enregistrer</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FormulaireActivite({ item, onChange }: { item: Activite; onChange: (item: Activite) => void }) {
  function champ(cle: keyof Activite, valeur: string) {
    onChange({ ...item, [cle]: valeur });
  }

  const classeInput =
    "w-full px-4 py-2.5 rounded-2xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40";
  const classeLabel = "block text-xs uppercase tracking-widest text-muted-foreground mb-1.5 font-semibold";

  return (
    <div className="space-y-4 py-2">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={classeLabel}>Titre (FR)</label>
          <input value={item.titre_fr} onChange={(e) => champ("titre_fr", e.target.value)} className={classeInput} />
        </div>
        <div>
          <label className={classeLabel}>Title (EN)</label>
          <input value={item.titre_en} onChange={(e) => champ("titre_en", e.target.value)} className={classeInput} />
        </div>
      </div>
      <div>
        <label className={classeLabel}>Description (FR)</label>
        <textarea rows={3} value={item.description_fr} onChange={(e) => champ("description_fr", e.target.value)} className={classeInput} />
      </div>
      <div>
        <label className={classeLabel}>Description (EN)</label>
        <textarea rows={3} value={item.description_en} onChange={(e) => champ("description_en", e.target.value)} className={classeInput} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={classeLabel}>Date</label>
          <input type="date" value={item.date} onChange={(e) => champ("date", e.target.value)} className={classeInput} />
        </div>
        <div>
          <label className={classeLabel}>Lieu</label>
          <input value={item.lieu} onChange={(e) => champ("lieu", e.target.value)} className={classeInput} />
        </div>
      </div>
      <div>
        <label className={classeLabel}>Chiffre d'impact</label>
        <input value={item.impact_chiffre} onChange={(e) => champ("impact_chiffre", e.target.value)} className={classeInput} />
      </div>
      <div>
        <label className={classeLabel}>Images</label>
        <div className="space-y-2">
          {item.images.map((url, i) => (
            <div key={i} className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-background px-4 py-2.5 text-sm">
              <span className="truncate text-muted-foreground">{url.split("/").pop()}</span>
              <button
                type="button"
                onClick={() => onChange({ ...item, images: item.images.filter((_, idx) => idx !== i) })}
                className="text-muted-foreground hover:text-destructive transition"
              >
                Retirer
              </button>
            </div>
          ))}
          <FileDropzone value="" kind="image" onChange={(url) => onChange({ ...item, images: [...item.images, url] })} />
        </div>
      </div>
    </div>
  );
}
