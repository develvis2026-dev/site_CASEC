// Upload/liste/suppression Cloudinary en fetch() brut, signés à la main : le SDK Node officiel
// ("cloudinary") dépend de fs/streams Node, incompatible avec le runtime Workers. Web Crypto
// (crypto.subtle) suffit pour le SHA-1 requis par la signature d'upload.
//
// Hypothèse à vérifier contre la doc Cloudinary actuelle si un upload échoue en prod : le
// détail exact des endpoints/paramètres ci-dessous vient de la doc "upload API" + "Admin API"
// telle que connue au moment de l'écriture, pas d'un test contre un vrai compte.

type CloudinaryEnv = { cloudName: string; apiKey: string; apiSecret: string };

// CLOUDINARY_URL est le format que le dashboard Cloudinary affiche par défaut
// ("cloudinary://<api_key>:<api_secret>@<cloud_name>") — on le parse plutôt que d'exiger
// trois variables séparées, pour coller à ce que l'utilisateur copie-colle réellement.
async function getCloudinaryEnv(): Promise<CloudinaryEnv> {
  const { env } = await import("cloudflare:workers");
  const vars = env as Record<string, string | undefined>;
  const cloudinaryUrl = vars.CLOUDINARY_URL;
  if (!cloudinaryUrl) {
    throw new Error("CLOUDINARY_URL manquant (voir .dev.vars / secrets Cloudflare).");
  }
  let parsed: URL;
  try {
    parsed = new URL(cloudinaryUrl);
  } catch {
    throw new Error("CLOUDINARY_URL mal formé (attendu : cloudinary://<api_key>:<api_secret>@<cloud_name>).");
  }
  const apiKey = parsed.username;
  const apiSecret = parsed.password;
  const cloudName = parsed.host;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("CLOUDINARY_URL mal formé (attendu : cloudinary://<api_key>:<api_secret>@<cloud_name>).");
  }
  return { cloudName, apiKey, apiSecret };
}

async function sha1Hex(texte: string): Promise<string> {
  const bytes = new TextEncoder().encode(texte);
  const digest = await crypto.subtle.digest("SHA-1", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Signature Cloudinary : sha1(paramètres triés alphabétiquement en "clé=valeur&..." + api_secret),
// en excluant file/cloud_name/resource_type/api_key (jamais signés).
async function signParams(params: Record<string, string>, apiSecret: string): Promise<string> {
  const base = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return sha1Hex(base + apiSecret);
}

export type CloudinaryResourceType = "image" | "raw";

export type CloudinaryUploadResult = {
  publicId: string;
  url: string;
  bytes: number;
  resourceType: CloudinaryResourceType;
};

// Type détecté en amont (content.server.ts) : "image" -> resource_type "image" (transformations
// Cloudinary possibles), "pdf" -> resource_type "raw" (stockage tel quel, pas de traitement).
export async function uploadToCloudinary(
  file: File,
  kind: "image" | "pdf",
): Promise<CloudinaryUploadResult> {
  const { cloudName, apiKey, apiSecret } = await getCloudinaryEnv();
  const resourceType: CloudinaryResourceType = kind === "pdf" ? "raw" : "image";
  const timestamp = String(Math.floor(Date.now() / 1000));
  const nomBase = file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");
  // Les ressources "raw" sont servies telles quelles sous leur public_id : l'extension doit y
  // figurer explicitement. Les ressources "image" gèrent le format séparément, pas d'extension ici.
  const publicId =
    resourceType === "raw"
      ? `uploads/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9_.-]/g, "_")}`
      : `uploads/${crypto.randomUUID()}-${nomBase}`;

  const signature = await signParams({ public_id: publicId, timestamp }, apiSecret);

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", apiKey);
  formData.append("timestamp", timestamp);
  formData.append("public_id", publicId);
  formData.append("signature", signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`, {
    method: "POST",
    body: formData,
  });
  if (!response.ok) {
    throw new Error(`Échec upload Cloudinary (${response.status}) : ${await response.text()}`);
  }
  const result = (await response.json()) as { secure_url: string; public_id: string; bytes: number };
  return { publicId: result.public_id, url: result.secure_url, bytes: result.bytes, resourceType };
}

export type CloudinaryResource = {
  publicId: string;
  url: string;
  bytes: number;
  createdAt: string;
  resourceType: CloudinaryResourceType;
};

// Admin API (Basic Auth api_key:api_secret, pas de signature) — scindée par resource_type,
// on interroge "image" et "raw" séparément puis on fusionne (limite Cloudinary : un seul
// resource_type par appel de listing).
export async function listCloudinaryResources(): Promise<CloudinaryResource[]> {
  const { cloudName, apiKey, apiSecret } = await getCloudinaryEnv();
  const authHeader = `Basic ${btoa(`${apiKey}:${apiSecret}`)}`;

  const types: CloudinaryResourceType[] = ["image", "raw"];
  const listes = await Promise.all(
    types.map(async (resourceType) => {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/resources/${resourceType}?prefix=uploads/&type=upload&max_results=500`,
        { headers: { Authorization: authHeader } },
      );
      if (!response.ok) return [];
      const data = (await response.json()) as {
        resources: { public_id: string; secure_url: string; bytes: number; created_at: string }[];
      };
      return data.resources.map((r) => ({
        publicId: r.public_id,
        url: r.secure_url,
        bytes: r.bytes,
        createdAt: r.created_at,
        resourceType,
      }));
    }),
  );
  return listes.flat();
}

export async function deleteCloudinaryResource(publicId: string, resourceType: CloudinaryResourceType): Promise<void> {
  const { cloudName, apiKey, apiSecret } = await getCloudinaryEnv();
  const authHeader = `Basic ${btoa(`${apiKey}:${apiSecret}`)}`;
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/resources/${resourceType}?public_ids[]=${encodeURIComponent(publicId)}`,
    { method: "DELETE", headers: { Authorization: authHeader } },
  );
  if (!response.ok) {
    throw new Error(`Échec suppression Cloudinary (${response.status}) : ${await response.text()}`);
  }
}
