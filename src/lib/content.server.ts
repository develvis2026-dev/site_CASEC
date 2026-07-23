import { z } from "zod";
import { createServerFn } from "@tanstack/react-start";
import { readContent, writeContent } from "@/lib/db.server";
import { verifyToken } from "@/lib/auth.server";
import { uploadToCloudinary, listCloudinaryResources, deleteCloudinaryResource, type CloudinaryResourceType } from "@/lib/cloudinary.server";
import defaultActivites from "@/data/activites.json";
import defaultTemoignages from "@/data/temoignages.json";
import defaultActualites from "@/data/actualites.json";
import defaultRapports from "@/data/rapports.json";
import defaultGalerie from "@/data/galerie.json";
import defaultProgrammes from "@/data/programmes.json";

// Chaque module = une clé KV + un schéma. items() donne toujours un id (uuid côté client à
// la création) pour que le dashboard puisse éditer/supprimer une entrée dans le tableau.
//
// Bilingue (titre_fr/titre_en, pas juste "titre") : Activités remplace la timeline de
// l'accueil, qui était bilingue — un schéma mono-langue aurait fait perdre la traduction
// anglaise de cette section. activites.json sert de repli tant que rien n'est publié depuis
// l'admin, avec les 7 jalons déjà sur le site aujourd'hui (comme stats.json/partners.json).
const activiteSchema = z.object({
  id: z.string(),
  titre_fr: z.string(),
  titre_en: z.string(),
  description_fr: z.string(),
  description_en: z.string(),
  date: z.string(),
  lieu: z.string(),
  impact_chiffre: z.string(),
  images: z.array(z.string()),
});
// type distingue les témoignages texte (page Impact) des témoignages vidéo (page Média,
// ex-liste "Youth Talks" en dur). Bilingue comme Activités, pour la même raison : le
// contenu texte existant (impact.tsx) avait un rôle/citation traduits, un schéma mono-langue
// aurait fait perdre l'anglais. temoignages.json seed les 17 vidéos Youth Talks existantes
// + les 3 témoignages texte déjà publiés, pour ne rien perdre tant que rien n'est republié.
const temoignageSchema = z.object({
  id: z.string(),
  type: z.enum(["texte", "video"]),
  nom: z.string(),
  pays: z.string(),
  role_fr: z.string(),
  role_en: z.string(),
  texte_fr: z.string(),
  texte_en: z.string(),
  photo: z.string(),
  video_url: z.string(),
});
// Bilingue comme Activités/Témoignages : remplace la section "Temps forts du CASEC" de
// impact.tsx (ex-src/lib/news.ts), qui affichait déjà un titre/texte traduits par entrée.
// actualites.json seed les 9 actus existantes, pour ne rien perdre tant que rien n'est republié.
const actualiteSchema = z.object({
  id: z.string(),
  titre_fr: z.string(),
  titre_en: z.string(),
  description_fr: z.string(),
  description_en: z.string(),
  image: z.string(),
  date: z.string(),
  lien: z.string(),
});
const programmeSchema = z.object({
  id: z.string(),
  titre: z.string(),
  description: z.string(),
  icone: z.string(),
});
// Bilingue comme les autres modules. fichier reste un chemin statique (public/documents/...)
// tant que l'upload R2 des rapports n'est pas branché (point Médiathèque) — taille n'est pas
// éditable depuis l'admin pour l'instant, seedée manuellement pour les 2 rapports existants.
const rapportSchema = z.object({
  id: z.string(),
  titre_fr: z.string(),
  titre_en: z.string(),
  description_fr: z.string(),
  description_en: z.string(),
  fichier: z.string(),
  date: z.string(),
  taille: z.string(),
});
// Bilingue comme les autres modules. categorie distingue les images de la galerie "En action"
// de l'accueil de celles de la page Média (le même fichier peut apparaître dans les deux avec
// des entrées différentes). image reste un chemin statique (public/images/...) tant que
// l'upload R2 n'est pas branché (point Médiathèque).
const galerieSchema = z.object({
  id: z.string(),
  titre_fr: z.string(),
  titre_en: z.string(),
  description_fr: z.string(),
  description_en: z.string(),
  image: z.string(),
  categorie: z.enum(["accueil", "galerie"]),
  date: z.string(),
});

export type Activite = z.infer<typeof activiteSchema>;
export type Temoignage = z.infer<typeof temoignageSchema>;
export type Actualite = z.infer<typeof actualiteSchema>;
export type Programme = z.infer<typeof programmeSchema>;
export type Rapport = z.infer<typeof rapportSchema>;
export type GalerieItem = z.infer<typeof galerieSchema>;
export type MediaItem = {
  key: string;
  size: number;
  uploaded: string;
  url: string;
  resourceType: CloudinaryResourceType;
};

// Lecture individuelle par module (réutilisable ailleurs, ex. futures pages publiques).
export const getActivites = createServerFn({ method: "GET" }).handler(() =>
  readContent<Activite>("activites", defaultActivites as Activite[]),
);
export const getTemoignages = createServerFn({ method: "GET" }).handler(() =>
  readContent<Temoignage>("temoignages", defaultTemoignages as Temoignage[]),
);
export const getActualites = createServerFn({ method: "GET" }).handler(() =>
  readContent<Actualite>("actualites", defaultActualites as Actualite[]),
);
export const getProgrammes = createServerFn({ method: "GET" }).handler(() =>
  readContent<Programme>("programmes", defaultProgrammes as Programme[]),
);
export const getRapports = createServerFn({ method: "GET" }).handler(() =>
  readContent<Rapport>("rapports", defaultRapports as Rapport[]),
);
export const getGalerie = createServerFn({ method: "GET" }).handler(() =>
  readContent<GalerieItem>("galerie", defaultGalerie as GalerieItem[]),
);

// Le dashboard n'appelle que celle-ci au montage : un seul aller-retour pour les 6 modules
// plutôt que 6 requêtes séparées.
export const getAllContent = createServerFn({ method: "GET" }).handler(async () => {
  const [activites, temoignages, actualites, programmes, rapports, galerie] = await Promise.all([
    readContent<Activite>("activites", defaultActivites as Activite[]),
    readContent<Temoignage>("temoignages", defaultTemoignages as Temoignage[]),
    readContent<Actualite>("actualites", defaultActualites as Actualite[]),
    readContent<Programme>("programmes", defaultProgrammes as Programme[]),
    readContent<Rapport>("rapports", defaultRapports as Rapport[]),
    readContent<GalerieItem>("galerie", defaultGalerie as GalerieItem[]),
  ]);
  return { activites, temoignages, actualites, programmes, rapports, galerie };
});

// Un seul bouton "Publier" côté dashboard = un seul appel qui réécrit les 6 tableaux
// d'un coup. Chaque écriture vérifie le token — sécurité côté serveur, pas seulement
// côté UI (un client modifié ne peut pas contourner ça).
export const saveAllContent = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        token: z.string(),
        activites: z.array(activiteSchema),
        temoignages: z.array(temoignageSchema),
        actualites: z.array(actualiteSchema),
        programmes: z.array(programmeSchema),
        rapports: z.array(rapportSchema),
        galerie: z.array(galerieSchema),
      })
      .parse(data),
  )
  .handler(async ({ data }): Promise<{ ok: true } | { ok: false; error: string }> => {
    if (!(await verifyToken(data.token))) {
      return { ok: false, error: "Non autorisé — reconnectez-vous." };
    }
    try {
      await Promise.all([
        writeContent("activites", data.activites),
        writeContent("temoignages", data.temoignages),
        writeContent("actualites", data.actualites),
        writeContent("programmes", data.programmes),
        writeContent("rapports", data.rapports),
        writeContent("galerie", data.galerie),
      ]);
      return { ok: true };
    } catch (error) {
      console.error("Échec d'écriture dans Supabase :", error);
      return {
        ok: false,
        error: "Supabase n'est pas configuré (voir .dev.vars / secrets Cloudflare) — impossible de publier.",
      };
    }
  });

const TAILLE_MAX = { image: 10 * 1024 * 1024, pdf: 20 * 1024 * 1024 } as const;
const TYPES_AUTORISES = {
  image: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  pdf: ["application/pdf"],
} as const;

// Upload vers Cloudinary : le fichier passe par le Worker (FormData), qui signe et relaie
// vers l'API Cloudinary — la clé API/secret ne quitte jamais le serveur.
export const uploadFile = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    if (!(data instanceof FormData)) throw new Error("FormData attendu.");
    return data;
  })
  .handler(async ({ data: formData }): Promise<{ ok: true; url: string } | { ok: false; error: string }> => {
    const token = formData.get("token");
    const type = formData.get("type");
    const file = formData.get("file");

    if (typeof token !== "string" || !(await verifyToken(token))) {
      return { ok: false, error: "Non autorisé — reconnectez-vous." };
    }
    if (type !== "image" && type !== "pdf") {
      return { ok: false, error: "Type de fichier invalide." };
    }
    if (!(file instanceof File)) {
      return { ok: false, error: "Aucun fichier reçu." };
    }
    if (!(TYPES_AUTORISES[type] as readonly string[]).includes(file.type)) {
      return { ok: false, error: `Format non accepté pour ${type === "pdf" ? "un PDF" : "une image"}.` };
    }
    if (file.size > TAILLE_MAX[type]) {
      return { ok: false, error: `Fichier trop volumineux (max ${type === "pdf" ? "20" : "10"} Mo).` };
    }

    try {
      const resultat = await uploadToCloudinary(file, type);
      return { ok: true, url: resultat.url };
    } catch (error) {
      console.error("Échec d'upload Cloudinary :", error);
      return {
        ok: false,
        error: "Cloudinary n'est pas configuré (voir .dev.vars / secrets Cloudflare) — impossible d'envoyer le fichier.",
      };
    }
  });

// Liste le contenu Cloudinary pour l'onglet Médiathèque — lecture seule, pas de vérification
// de token (même logique que getAllContent : les GET de ce module ne sont pas protégés,
// seules les écritures le sont).
export const listMedia = createServerFn({ method: "GET" }).handler(async (): Promise<MediaItem[]> => {
  try {
    const ressources = await listCloudinaryResources();
    return ressources.map((r) => ({
      key: r.publicId,
      size: r.bytes,
      uploaded: r.createdAt,
      url: r.url,
      resourceType: r.resourceType,
    }));
  } catch (error) {
    console.error("Échec de listage Cloudinary :", error);
    return [];
  }
});

export const deleteMedia = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z.object({ token: z.string(), key: z.string(), resourceType: z.enum(["image", "raw"]) }).parse(data),
  )
  .handler(async ({ data }): Promise<{ ok: true } | { ok: false; error: string }> => {
    if (!(await verifyToken(data.token))) {
      return { ok: false, error: "Non autorisé — reconnectez-vous." };
    }
    try {
      await deleteCloudinaryResource(data.key, data.resourceType);
      return { ok: true };
    } catch (error) {
      console.error("Échec de suppression Cloudinary :", error);
      return { ok: false, error: "Échec de la suppression sur Cloudinary." };
    }
  });
