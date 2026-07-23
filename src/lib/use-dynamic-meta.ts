import { useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/translations";

// Le head() de chaque route est statique et rendu côté serveur en français (langue par
// défaut du site, voir __root.tsx) — un crawler voit toujours le FR. Ce hook corrige
// <title> et <meta name="description"> côté client après montage, pour les visiteurs dont
// la préférence de langue (localStorage) ou le choix manuel est l'anglais.
export function useDynamicMeta(titleKey: TranslationKey, descriptionKey: TranslationKey) {
  const { t, lang } = useI18n();

  useEffect(() => {
    document.title = t(titleKey);
    document.querySelector('meta[name="description"]')?.setAttribute("content", t(descriptionKey));
  }, [lang, t, titleKey, descriptionKey]);
}
