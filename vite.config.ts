// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, cloudflare (build-only),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... } }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
// @cloudflare/vite-plugin builds from this — wrangler.jsonc main alone is insufficient.
export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  vite: {
    build: {
      // cloudflare:workers is provided by the Workers runtime itself (used to read secrets
      // in supabase.server.ts, cloudinary.server.ts, contact.server.ts) — Rollup must not
      // try to bundle it.
      rollupOptions: { external: ["cloudflare:workers"] },
    },
    // Same reason, but for `vite dev`'s esbuild dependency scanner — a separate code path
    // from the Rollup build above. Without this, `npm run dev` prints a scary (but
    // non-fatal) "Failed to run dependency scan" error on every cold start.
    optimizeDeps: {
      exclude: ["cloudflare:workers"],
    },
  },
});
