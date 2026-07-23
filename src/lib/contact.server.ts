import { z } from "zod";
import { createServerFn } from "@tanstack/react-start";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Le nom est trop court.").max(120),
  email: z.string().trim().email("Adresse e-mail invalide."),
  subject: z.string().trim().max(200).optional().default(""),
  message: z.string().trim().min(10, "Le message est trop court.").max(5000),
});

export type ContactFormInput = z.infer<typeof contactSchema>;
export type ContactFormResult = { ok: true } | { ok: false; error: string };

const FROM_ADDRESS = "no-reply@casec-acsac.org";
const TO_ADDRESS = "hello@elvisadjahoungba.com";

// Envoi direct via Resend, aucune persistance du message nulle part (choix assumé : si
// l'envoi échoue, le message est perdu — plus simple qu'une double source de vérité KV/e-mail).
async function sendContactEmail(data: ContactFormInput): Promise<void> {
  const { env } = await import("cloudflare:workers");
  const apiKey = (env as Record<string, string | undefined>).RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY absent (voir .dev.vars / secrets Cloudflare).");

  const texte = [
    "Nouveau message depuis le formulaire de contact du site CASEC | ACSAC",
    "",
    `Nom : ${data.name}`,
    `E-mail : ${data.email}`,
    `Sujet : ${data.subject || "(non renseigné)"}`,
    "",
    "Message :",
    data.message,
  ].join("\n");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: `Site CASEC | ACSAC <${FROM_ADDRESS}>`,
      to: [TO_ADDRESS],
      reply_to: data.email,
      subject: `[casec-acsac.org] ${data.subject || "Nouveau message de contact"}`,
      text: texte,
    }),
  });
  if (!response.ok) {
    throw new Error(`Échec d'envoi Resend (${response.status}) : ${await response.text()}`);
  }
}

export const submitContactForm = createServerFn({ method: "POST" })
  .validator((data: unknown) => contactSchema.parse(data))
  .handler(async ({ data }): Promise<ContactFormResult> => {
    try {
      await sendContactEmail(data);
      return { ok: true };
    } catch (error) {
      console.error("Échec de l'envoi de l'e-mail de contact :", error);
      return { ok: false, error: "Échec de l'envoi. Réessayez plus tard ou écrivez-nous directement." };
    }
  });
