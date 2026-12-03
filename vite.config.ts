/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

import { VitePWA } from 'vite-plugin-pwa';
import { generateSeo } from './scripts/generate-seo.mjs';

let generateSeoPages = false;

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'generate-static-seo-pages',
      apply: 'build',
      configResolved(config) {
        generateSeoPages = config.build.outDir === 'dist';
      },
      // Run before vite-plugin-pwa: the service worker must hash the final HTML.
      async closeBundle() {
        if (generateSeoPages) await generateSeo();
      },
    },
    VitePWA({
      registerType: 'prompt',
      // Bundled example illustrations must also be available offline.
      // The public reading pages are online documents. Only the app entry must
      // be precached for offline project work; precaching every HTML page can
      // exceed installation limits in browsers and local Workers.
      workbox: {
        globPatterns: ['**/*.{js,css,png,svg,ico,webmanifest}', 'index.html'],
        // Cloudflare serves /index.html through a redirect to /. Precache the
        // actual URL so the service worker can install on Workers Assets.
        manifestTransforms: [
          async (entries) => ({
            manifest: entries.map((entry) =>
              entry.url === 'index.html' ? { ...entry, url: '/' } : entry,
            ),
            warnings: [],
          }),
        ],
        navigateFallback: '/',
      },
      includeAssets: [
        'pwa-192x192.png',
        'pwa-512x512.png',
        'apple-touch-icon.png',
        'favicon.ico',
        'og-preview.png',
      ],
      manifest: {
        id: '/',
        name: 'Storyboard-Creator',
        short_name: 'Storyboard',
        description: 'Planen · Gestalten · Drucken',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        lang: 'de',
        background_color: '#f4f2ef',
        theme_color: '#f4f2ef',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
  test: {
    // i18next mit Default-Deutsch initialisieren, damit i18n.t() in Tests echte Strings liefert.
    setupFiles: ['./src/test/setup-i18n.ts'],
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/dist-recovery/**',
      '**/.claude/worktrees/**',
      'tests/e2e/**',
      'tests/ci-diagnostics/**',
      'tests/domain-isolation.test.ts',
      'scripts/**',
    ],
  },
});
