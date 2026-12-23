import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { zapisKadru } from './skrypty/zapis-kadru.ts'

// Messenger i Discord potrzebują pełnego adresu obrazka podglądu. Vercel i Netlify podają adres same,
// gdzie indziej trzeba go wpisać: ADRES_GRY=https://moja-gra.pl npm run build
const { ADRES_GRY, VERCEL_PROJECT_PRODUCTION_URL, URL: NETLIFY_URL } = process.env
const adres = ADRES_GRY ?? (VERCEL_PROJECT_PRODUCTION_URL ? `https://${VERCEL_PROJECT_PRODUCTION_URL}` : NETLIFY_URL)
process.env.VITE_ADRES = adres ? `${adres.replace(/\/$/, '')}/` : ''
if (!adres && process.argv.includes('build'))
  console.warn('\nUWAGA: brak ADRES_GRY, więc podgląd linku na Messengerze nie pokaże obrazka.\n')

// https://vite.dev/config/
export default defineConfig({
  base: './', // działa też w podfolderze, np. na GitHub Pages
  plugins: [
    react(),
    tailwindcss(),
    zapisKadru(),
    VitePWA({
      // Nowa wersja pobiera się w tle i włącza po zamknięciu gry, żeby nie przerwać rozgrywki.
      registerType: 'prompt',
      injectRegister: 'script-defer',
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2,webp}'],
        cleanupOutdatedCaches: true,
        // Zdjęcia ważą razem kilka megabajtów, więc zapisują się dopiero, gdy gracz je zobaczy.
        globIgnores: ['auta/**'],
        runtimeCaching: [
          {
            urlPattern: /\/auta\/(duze\/)?[^/]+\.webp$/,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'zdjecia', expiration: { maxEntries: 400 } },
          },
        ],
      },
      manifest: {
        id: './',
        name: 'Wyższa czy niższa',
        short_name: 'Wyższa niższa', // pod ikoną mieści się ok. 12 znaków
        description: 'Które auto ma więcej koni? Zgaduj i pobij rekord.',
        lang: 'pl',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#0b0b2b',
        theme_color: '#0b0b2b',
        categories: ['games'],
        icons: [
          { src: 'ikony/ikona-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'ikony/ikona-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'ikony/ikona-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
