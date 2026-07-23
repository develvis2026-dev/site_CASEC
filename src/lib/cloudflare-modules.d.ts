// Déclaration minimale pour le module virtuel du runtime Cloudflare Workers, utilisé pour lire
// les secrets (Supabase, Cloudinary, Resend). Volontairement pas @cloudflare/workers-types :
// ce paquet déclare ses types au niveau global et entre en conflit avec les libs DOM
// utilisées par le reste de l'app (un seul tsconfig couvre client + serveur ici).
declare module "cloudflare:workers" {
  export const env: Record<string, any>;
}
