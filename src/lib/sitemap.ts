// Générée dynamiquement (voir server.ts) plutôt qu'écrite en dur dans public/, pour que
// la liste puisse un jour être complétée par d'autres pages sans dupliquer la logique de
// construction du XML.
export const SITE_URL = "https://casec-acsac.org";

type SitemapRoute = { path: string; changefreq: string; priority: string };

export const staticRoutes: SitemapRoute[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/about", changefreq: "monthly", priority: "0.8" },
  { path: "/programs", changefreq: "monthly", priority: "0.8" },
  { path: "/impact", changefreq: "monthly", priority: "0.7" },
  { path: "/media", changefreq: "weekly", priority: "0.6" },
  { path: "/partners", changefreq: "monthly", priority: "0.6" },
  { path: "/get-involved", changefreq: "monthly", priority: "0.7" },
  { path: "/contact", changefreq: "yearly", priority: "0.5" },
];

export function renderSitemapXml(routes: SitemapRoute[] = staticRoutes): string {
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = routes
    .map(
      (r) => `  <url>
    <loc>${SITE_URL}${r.path}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}
