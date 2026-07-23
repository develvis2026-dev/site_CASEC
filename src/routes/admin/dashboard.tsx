import { useEffect, useState } from "react";
import { getSiteData, saveSiteData } from "@/lib/admin.server";
import {
  getAllContent,
  saveAllContent,
  listMedia,
  uploadFile,
  deleteMedia,
  type Activite,
  type Temoignage,
  type Actualite,
  type Programme,
  type Rapport,
  type GalerieItem,
  type MediaItem,
} from "@/lib/content.server";
import type { StatsData, PartnersData } from "@/lib/db.server";
import { Button } from "@/components/ui/button";
import { AdminLayout, Badge, type AdminSection, type QuickAction } from "@/components/admin/AdminLayout";
import { ActivitesSection } from "@/components/admin/sections/ActivitesSection";
import { ModuleEditor, type ChampDef } from "@/components/admin/ModuleEditor";
import { PasswordChangeForm } from "@/components/admin/PasswordChangeForm";
import { Trash2, Plus, CircleAlert, UploadCloud, FileText as FileTextIcon, Image as ImageIcon } from "lucide-react";

type PublishStatus = "idle" | "loading" | "success" | "error";

const CHAMPS_TEMOIGNAGES: ChampDef[] = [
  {
    cle: "type",
    label: "Type",
    type: "select",
    options: [
      { valeur: "texte", label: "Texte" },
      { valeur: "video", label: "Vidéo" },
    ],
  },
  { cle: "nom", label: "Nom", type: "text" },
  { cle: "pays", label: "Pays", type: "text" },
  { cle: "role_fr", label: "Rôle (FR)", type: "text" },
  { cle: "role_en", label: "Role (EN)", type: "text" },
  { cle: "texte_fr", label: "Témoignage (FR)", type: "textarea" },
  { cle: "texte_en", label: "Témoignage (EN)", type: "textarea" },
  { cle: "photo", label: "Photo", type: "image" },
  { cle: "video_url", label: "Lien vidéo (YouTube)", type: "url" },
];
const CHAMPS_ACTUALITES: ChampDef[] = [
  { cle: "titre_fr", label: "Titre (FR)", type: "text" },
  { cle: "titre_en", label: "Title (EN)", type: "text" },
  { cle: "description_fr", label: "Description (FR)", type: "textarea" },
  { cle: "description_en", label: "Description (EN)", type: "textarea" },
  { cle: "image", label: "Image", type: "image" },
  { cle: "date", label: "Date", type: "date" },
  { cle: "lien", label: "Lien", type: "url" },
];
const CHAMPS_PROGRAMMES: ChampDef[] = [
  { cle: "titre", label: "Titre", type: "text" },
  { cle: "description", label: "Description", type: "textarea" },
  { cle: "icone", label: "Icône (nom Lucide, ex. Users)", type: "text" },
];
const CHAMPS_RAPPORTS: ChampDef[] = [
  { cle: "titre_fr", label: "Titre (FR)", type: "text" },
  { cle: "titre_en", label: "Title (EN)", type: "text" },
  { cle: "description_fr", label: "Description (FR)", type: "textarea" },
  { cle: "description_en", label: "Description (EN)", type: "textarea" },
  { cle: "fichier", label: "Fichier (chemin)", type: "file" },
  { cle: "date", label: "Date", type: "date" },
];
const CHAMPS_GALERIE: ChampDef[] = [
  { cle: "titre_fr", label: "Titre (FR)", type: "text" },
  { cle: "titre_en", label: "Title (EN)", type: "text" },
  { cle: "description_fr", label: "Description (FR)", type: "textarea" },
  { cle: "description_en", label: "Description (EN)", type: "textarea" },
  { cle: "image", label: "Image (chemin)", type: "file" },
  {
    cle: "categorie",
    label: "Catégorie",
    type: "select",
    options: [
      { valeur: "accueil", label: "Accueil" },
      { valeur: "galerie", label: "Galerie (page Média)" },
    ],
  },
  { cle: "date", label: "Date", type: "date" },
];

export function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [section, setSection] = useState<AdminSection>("dashboard");

  const [stats, setStats] = useState<StatsData | null>(null);
  const [partners, setPartners] = useState<PartnersData | null>(null);
  const [activites, setActivites] = useState<Activite[] | null>(null);
  const [temoignages, setTemoignages] = useState<Temoignage[] | null>(null);
  const [actualites, setActualites] = useState<Actualite[] | null>(null);
  const [programmes, setProgrammes] = useState<Programme[] | null>(null);
  const [rapports, setRapports] = useState<Rapport[] | null>(null);
  const [galerie, setGalerie] = useState<GalerieItem[] | null>(null);
  const [media, setMedia] = useState<MediaItem[]>([]);

  const [loadError, setLoadError] = useState(false);
  const [publishStatus, setPublishStatus] = useState<PublishStatus>("idle");
  const [publishError, setPublishError] = useState("");
  const [showToast, setShowToast] = useState(false);

  function rafraichirMedia() {
    listMedia().then(setMedia);
  }

  useEffect(() => {
    Promise.all([getSiteData(), getAllContent(), listMedia()])
      .then(([site, contenu, fichiers]) => {
        setStats(site.stats);
        setPartners(site.partners);
        setActivites(contenu.activites);
        setTemoignages(contenu.temoignages);
        setActualites(contenu.actualites);
        setProgrammes(contenu.programmes);
        setRapports(contenu.rapports);
        setGalerie(contenu.galerie);
        setMedia(fichiers);
      })
      .catch(() => setLoadError(true));
  }, []);

  const toutCharge =
    stats && partners && activites && temoignages && actualites && programmes && rapports && galerie;

  async function handlePublish() {
    const token = sessionStorage.getItem("admin_token");
    if (!token || !toutCharge) return;
    setPublishStatus("loading");
    try {
      const [resultSite, resultContenu] = await Promise.all([
        saveSiteData({ data: { token, stats: stats!, partners: partners! } }),
        saveAllContent({
          data: {
            token,
            activites: activites!,
            temoignages: temoignages!,
            actualites: actualites!,
            programmes: programmes!,
            rapports: rapports!,
            galerie: galerie!,
          },
        }),
      ]);
      if (resultSite.ok && resultContenu.ok) {
        setPublishStatus("success");
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      } else {
        setPublishStatus("error");
        setPublishError(!resultSite.ok ? resultSite.error : !resultContenu.ok ? resultContenu.error : "Échec de la publication.");
      }
    } catch {
      setPublishStatus("error");
      setPublishError("Échec de la publication. Réessayez.");
    }
  }

  function onQuickAction(action: QuickAction) {
    if (action === "activite") setSection("activites");
    if (action === "actualite") setSection("actualites");
    if (action === "partenaire") setSection("partenaires");
  }

  if (loadError) {
    return (
      <div className="min-h-screen grid place-items-center px-4">
        <div className="max-w-md w-full text-center p-8 rounded-3xl border border-destructive/30 bg-destructive/5">
          <div className="flex justify-center mb-3 text-destructive">
            <CircleAlert className="size-8" />
          </div>
          <p className="text-destructive font-semibold">Impossible de charger les données.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Vérifiez que Supabase est bien configuré (voir .dev.vars / secrets Cloudflare), puis réessayez.
          </p>
          <Button variant="outline" className="mt-5" onClick={() => window.location.reload()}>
            Réessayer
          </Button>
        </div>
      </div>
    );
  }

  if (!toutCharge) {
    return <div className="min-h-screen grid place-items-center text-muted-foreground">Chargement…</div>;
  }

  const apercu = [
    ...activites.slice(0, 3).map((a) => ({ id: a.id, titre: a.titre_fr, categorie: "Activité" })),
    ...actualites.slice(0, 3).map((a) => ({ id: a.id, titre: a.titre_fr, categorie: "Actualité" })),
    ...temoignages.slice(0, 3).map((t) => ({ id: t.id, titre: t.nom, categorie: "Témoignage" })),
  ].slice(0, 3);

  const statsClefs = { activites: activites.length, partenaires: partners.length, rapports: rapports.length };

  return (
    <AdminLayout
      section={section}
      onSectionChange={setSection}
      onLogout={onLogout}
      onQuickAction={onQuickAction}
      apercu={apercu}
      statsClefs={statsClefs}
    >
      {section === "dashboard" && (
        <TableauDeBord
          stats={stats}
          activites={activites}
          temoignages={temoignages}
          actualites={actualites}
          rapports={rapports}
        />
      )}
      {section === "statistiques" && <StatsTab stats={stats} onChange={setStats} />}
      {section === "partenaires" && <PartnersTab partners={partners} onChange={setPartners} />}
      {section === "activites" && <ActivitesSection items={activites} onChange={setActivites} />}
      {section === "temoignages" && (
        <SectionGenerique titre="Témoignages">
          <ModuleEditor
            champs={CHAMPS_TEMOIGNAGES}
            items={temoignages}
            onChange={setTemoignages}
            titreItem={(i) => i.nom}
            nouveauVide={() => ({
              id: crypto.randomUUID(),
              type: "texte" as const,
              nom: "",
              pays: "",
              role_fr: "",
              role_en: "",
              texte_fr: "",
              texte_en: "",
              photo: "",
              video_url: "",
            })}
          />
        </SectionGenerique>
      )}
      {section === "actualites" && (
        <SectionGenerique titre="Actualités">
          <ModuleEditor
            champs={CHAMPS_ACTUALITES}
            items={actualites}
            onChange={setActualites}
            titreItem={(i) => i.titre_fr}
            nouveauVide={() => ({
              id: crypto.randomUUID(),
              titre_fr: "",
              titre_en: "",
              description_fr: "",
              description_en: "",
              image: "",
              date: "",
              lien: "",
            })}
          />
        </SectionGenerique>
      )}
      {section === "programmes" && (
        <SectionGenerique titre="Programmes">
          <ModuleEditor
            champs={CHAMPS_PROGRAMMES}
            items={programmes}
            onChange={setProgrammes}
            titreItem={(i) => i.titre}
            nouveauVide={() => ({ id: crypto.randomUUID(), titre: "", description: "", icone: "" })}
          />
        </SectionGenerique>
      )}
      {section === "rapports" && (
        <SectionGenerique titre="Rapports">
          <ModuleEditor
            champs={CHAMPS_RAPPORTS}
            items={rapports}
            onChange={setRapports}
            titreItem={(i) => i.titre_fr}
            nouveauVide={() => ({
              id: crypto.randomUUID(),
              titre_fr: "",
              titre_en: "",
              description_fr: "",
              description_en: "",
              fichier: "",
              date: "",
              taille: "",
            })}
          />
        </SectionGenerique>
      )}
      {section === "galeries" && (
        <SectionGenerique titre="Galeries">
          <ModuleEditor
            champs={CHAMPS_GALERIE}
            items={galerie}
            onChange={setGalerie}
            titreItem={(i) => i.titre_fr}
            nouveauVide={() => ({
              id: crypto.randomUUID(),
              titre_fr: "",
              titre_en: "",
              description_fr: "",
              description_en: "",
              image: "",
              categorie: "accueil" as const,
              date: "",
            })}
          />
        </SectionGenerique>
      )}
      {section === "mediatheque" && (
        <SectionGenerique titre="Médiathèque">
          <MediathequeSection items={media} onRefresh={rafraichirMedia} />
        </SectionGenerique>
      )}
      {section === "parametres" && (
        <SectionGenerique titre="Paramètres">
          <ParametresTab />
        </SectionGenerique>
      )}

      <div className="mt-10 flex items-center gap-4">
        <Button onClick={handlePublish} disabled={publishStatus === "loading"}>
          {publishStatus === "loading" ? "Publication…" : "Publier les modifications"}
        </Button>
        {publishStatus === "error" && (
          <p role="alert" className="flex items-center gap-2 text-sm text-destructive font-medium">
            <CircleAlert className="size-4" /> {publishError}
          </p>
        )}
      </div>

      {showToast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 px-5 py-3 rounded-2xl gradient-brand text-primary-foreground shadow-brand font-semibold text-sm"
        >
          Publié avec succès
        </div>
      )}
    </AdminLayout>
  );
}

function SectionGenerique({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-6">{titre}</h1>
      {children}
    </div>
  );
}

function ParametresTab() {
  const [succes, setSucces] = useState(false);
  const token = sessionStorage.getItem("admin_token") ?? "";

  return (
    <div className="max-w-sm">
      <p className="text-sm text-muted-foreground mb-6">
        Change le mot de passe utilisé pour te connecter à cet espace admin.
      </p>
      <PasswordChangeForm
        token={token}
        submitLabel="Enregistrer"
        onSuccess={() => setSucces(true)}
      />
      {succes && (
        <p role="status" className="mt-4 text-sm text-primary font-medium">
          Mot de passe mis à jour.
        </p>
      )}
    </div>
  );
}

function formatTaille(octets: number): string {
  if (octets < 1024) return `${octets} o`;
  if (octets < 1024 * 1024) return `${(octets / 1024).toFixed(1)} Ko`;
  return `${(octets / 1024 / 1024).toFixed(1)} Mo`;
}

function nomAffiche(cle: string): string {
  return cle.replace(/^uploads\/[0-9a-f-]{36}-/i, "");
}

function MediathequeSection({ items, onRefresh }: { items: MediaItem[]; onRefresh: () => void }) {
  const [uploading, setUploading] = useState(false);
  const [erreur, setErreur] = useState("");

  async function envoyer(fichier: File | undefined) {
    if (!fichier) return;
    const token = sessionStorage.getItem("admin_token");
    if (!token) {
      setErreur("Session expirée, reconnectez-vous.");
      return;
    }
    const type = fichier.type === "application/pdf" ? "pdf" : fichier.type.startsWith("image/") ? "image" : null;
    if (!type) {
      setErreur("Format non supporté (image ou PDF uniquement).");
      return;
    }
    setUploading(true);
    setErreur("");
    const formData = new FormData();
    formData.append("file", fichier);
    formData.append("type", type);
    formData.append("token", token);
    try {
      const result = await uploadFile({ data: formData });
      if (result.ok) {
        onRefresh();
      } else {
        setErreur(result.error);
      }
    } catch {
      setErreur("Échec de l'envoi.");
    } finally {
      setUploading(false);
    }
  }

  async function supprimer(cle: string, resourceType: MediaItem["resourceType"]) {
    const token = sessionStorage.getItem("admin_token");
    if (!token) {
      setErreur("Session expirée, reconnectez-vous.");
      return;
    }
    if (!window.confirm(`Supprimer définitivement "${nomAffiche(cle)}" ?`)) return;
    try {
      const result = await deleteMedia({ data: { token, key: cle, resourceType } });
      if (result.ok) {
        onRefresh();
      } else {
        setErreur(result.error);
      }
    } catch {
      setErreur("Échec de la suppression.");
    }
  }

  return (
    <div className="space-y-5">
      <label className="flex flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-border px-6 py-8 text-center text-sm cursor-pointer hover:border-primary/40 transition">
        <UploadCloud className="size-6 text-muted-foreground" />
        <span className="text-muted-foreground">
          {uploading ? "Envoi…" : "Cliquer pour uploader une image ou un PDF"}
        </span>
        <input
          type="file"
          accept="image/*,application/pdf"
          className="hidden"
          disabled={uploading}
          onChange={(e) => envoyer(e.target.files?.[0])}
        />
      </label>
      {erreur && <p className="text-sm text-destructive font-medium">{erreur}</p>}

      {items.length === 0 ? (
        <div className="rounded-3xl border border-border bg-card p-10 text-center text-muted-foreground">
          Aucun élément
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <div key={item.key} className="rounded-3xl border border-border bg-card p-4">
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 min-w-0"
              >
                <div className="size-10 shrink-0 rounded-xl gradient-brand grid place-items-center text-primary-foreground">
                  {item.resourceType === "raw" ? <FileTextIcon className="size-4" /> : <ImageIcon className="size-4" />}
                </div>
                <div className="min-w-0">
                  <div className="font-medium text-sm truncate">{nomAffiche(item.key)}</div>
                  <div className="text-xs text-muted-foreground">
                    {formatTaille(item.size)} · {item.uploaded.slice(0, 10)}
                  </div>
                </div>
              </a>
              <button
                onClick={() => supprimer(item.key, item.resourceType)}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-destructive hover:underline"
              >
                <Trash2 className="size-3.5" /> Supprimer
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function TableauDeBord({
  stats,
  activites,
  temoignages,
  actualites,
  rapports,
}: {
  stats: StatsData;
  activites: Activite[];
  temoignages: Temoignage[];
  actualites: Actualite[];
  rapports: Rapport[];
}) {
  const cartes = [
    { label: "Jeunes mobilisés", valeur: stats.jeunes },
    { label: "Activités publiées", valeur: activites.length },
    { label: "Témoignages", valeur: temoignages.length },
    { label: "Rapports", valeur: rapports.length },
  ];

  const dernieresActivites = [...activites].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  const dernieresActions = [
    ...activites.map((a) => ({ id: a.id, titre: a.titre_fr, categorie: "Activité", date: a.date })),
    ...actualites.map((a) => ({ id: a.id, titre: a.titre_fr, categorie: "Actualité", date: a.date })),
    ...temoignages.map((t) => ({ id: t.id, titre: t.nom, categorie: "Témoignage", date: "" })),
  ].slice(0, 5);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-6">Tableau de bord</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cartes.map((c) => (
          <div key={c.label} className="p-5 rounded-3xl border border-border bg-card">
            <div className="text-2xl font-display font-bold text-gradient">{c.valeur}</div>
            <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="mb-8">
        <h2 className="font-display text-lg font-semibold mb-4">Dernières activités</h2>
        {dernieresActivites.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucune activité pour l'instant.</p>
        ) : (
          <div className="grid sm:grid-cols-3 gap-4">
            {dernieresActivites.map((a) => (
              <div key={a.id} className="p-5 rounded-3xl border border-border bg-card">
                <div className="font-semibold text-sm truncate">{a.titre_fr || "(sans titre)"}</div>
                <div className="mt-1 text-xs text-muted-foreground">{a.date}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-3xl border border-border bg-card overflow-hidden overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-widest text-muted-foreground">
              <th className="px-5 py-3 font-semibold">Titre</th>
              <th className="px-5 py-3 font-semibold">Catégorie</th>
              <th className="px-5 py-3 font-semibold">Date</th>
            </tr>
          </thead>
          <tbody>
            {dernieresActions.length === 0 && (
              <tr>
                <td colSpan={3} className="px-5 py-10 text-center text-muted-foreground">
                  Aucun élément
                </td>
              </tr>
            )}
            {dernieresActions.map((a) => (
              <tr key={a.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                <td className="px-5 py-3 font-medium">{a.titre || "(sans titre)"}</td>
                <td className="px-5 py-3">
                  <Badge>{a.categorie}</Badge>
                </td>
                <td className="px-5 py-3 text-muted-foreground">{a.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatsTab({ stats, onChange }: { stats: StatsData; onChange: (s: StatsData) => void }) {
  const fields: { key: keyof StatsData; label: string }[] = [
    { key: "jeunes", label: "Jeunes mobilisés" },
    { key: "pays", label: "Pays touchés" },
    { key: "programmes", label: "Programmes actifs" },
    { key: "ans", label: "Années d'action" },
  ];
  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-6">Statistiques</h1>
      <div className="grid sm:grid-cols-2 gap-5">
        {fields.map(({ key, label }) => (
          <div key={key} className="p-6 rounded-3xl border border-border bg-card">
            <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2 font-semibold">
              {label}
            </label>
            <input
              type="number"
              value={stats[key]}
              onChange={(e) => onChange({ ...stats, [key]: Number(e.target.value) })}
              className="w-full h-12 px-4 rounded-2xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function PartnersTab({ partners, onChange }: { partners: PartnersData; onChange: (p: PartnersData) => void }) {
  function updateGroup(index: number, patch: Partial<PartnersData[number]>) {
    onChange(partners.map((g, i) => (i === index ? { ...g, ...patch } : g)));
  }

  function addPartner(index: number) {
    updateGroup(index, { partners: [...partners[index].partners, { name_fr: "", name_en: "" }] });
  }

  function removePartner(groupIndex: number, partnerIndex: number) {
    updateGroup(groupIndex, {
      partners: partners[groupIndex].partners.filter((_, i) => i !== partnerIndex),
    });
  }

  function updatePartner(groupIndex: number, partnerIndex: number, patch: Partial<{ name_fr: string; name_en: string }>) {
    updateGroup(groupIndex, {
      partners: partners[groupIndex].partners.map((p, i) => (i === partnerIndex ? { ...p, ...patch } : p)),
    });
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-6">Partenaires</h1>
      <div className="space-y-6">
        {partners.map((group, gi) => (
          <div key={group.category_key} className="p-6 rounded-3xl border border-border bg-card">
            <div className="grid sm:grid-cols-2 gap-3 mb-4">
              <input
                value={group.title_fr}
                onChange={(e) => updateGroup(gi, { title_fr: e.target.value })}
                placeholder="Titre (FR)"
                className="h-11 px-4 rounded-xl border border-border bg-background font-display font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
              <input
                value={group.title_en}
                onChange={(e) => updateGroup(gi, { title_en: e.target.value })}
                placeholder="Title (EN)"
                className="h-11 px-4 rounded-xl border border-border bg-background font-display font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            <div className="space-y-2">
              {group.partners.map((p, pi) => (
                <div key={pi} className="flex gap-2 items-center">
                  <input
                    value={p.name_fr}
                    onChange={(e) => updatePartner(gi, pi, { name_fr: e.target.value })}
                    placeholder="Nom (FR)"
                    className="flex-1 h-10 px-3 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                  <input
                    value={p.name_en}
                    onChange={(e) => updatePartner(gi, pi, { name_en: e.target.value })}
                    placeholder="Name (EN)"
                    className="flex-1 h-10 px-3 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                  <button
                    onClick={() => removePartner(gi, pi)}
                    aria-label="Supprimer ce partenaire"
                    className="size-10 shrink-0 rounded-lg grid place-items-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={() => addPartner(gi)}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
            >
              <Plus className="size-4" /> Ajouter un partenaire
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
