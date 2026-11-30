// @ts-check
import { defineConfig, envField, fontProviders } from 'astro/config';
import wix from "@wix/astro";
import wixPages from "@wix/astro-pages";

import react from "@astrojs/react";
import wixHostingAdapter from "@wix/astro-wix-hosting-adapter";
import tailwindcss from "@tailwindcss/vite";

// @astrojs/cloudflare (under the Wix adapter) pre-bundles all ~300 Prism languages into the dev
// server's deps (1,200 of its 1,700 files). On Windows, Defender scans them for over a minute and
// Vite's rename of the deps folder fails with EPERM. We render no code blocks, so drop them.
/** @returns {import('vite').Plugin} */
function skipPrismPrebundle() {
  return {
    name: "kix:skip-prism-prebundle",
    enforce: "post",
    configEnvironment(name, config) {
      const deps = config.optimizeDeps;
      if (name === "ssr" && deps?.include) deps.include = deps.include.filter((id) => !id.includes("prism"));
    },
  };
}

// https://astro.build/config
export default defineConfig({
  vite: {
    plugins: [tailwindcss(), skipPrismPrebundle()],
    // The lazy 3D viewer (plan 11): pre-bundle its packages at dev startup. Found mid-request, they
    // make Vite re-bundle SSR deps while pages render, mixing two Reacts ("Invalid hook call").
    // The Cloudflare adapter forwards this list to the server environment too. `@wix/seo/components`
    // (category and product pages only) has the same problem on a cold server's first request.
    optimizeDeps: {
      include: ["three", "three/examples/jsm/environments/RoomEnvironment.js", "@react-three/fiber", "@react-three/drei", "@wix/seo/components"],
    },
  },
  // PostHog (plan 06). Public by design; optional so a missing value turns analytics off, never the site.
  env: {
    schema: {
      PUBLIC_POSTHOG_PROJECT_TOKEN: envField.string({ context: "client", access: "public", optional: true }),
      PUBLIC_POSTHOG_HOST: envField.string({ context: "client", access: "public", optional: true }),
    },
  },
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Barlow Condensed",
      cssVariable: "--font-barlow",
      weights: [400, 500, 600, 700, 800, 900],
      styles: ["normal", "italic"],
      subsets: ["latin"],
    },
  ],
  integrations: [wix(), wixPages(), react()],
  security: { checkOrigin: false },
  adapter: wixHostingAdapter(),

  image: {
    domains: ["static.wixstatic.com"],
  },

  output: "server",
});
