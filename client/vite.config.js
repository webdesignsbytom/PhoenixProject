import { defineConfig, loadEnv } from 'vite';
import { reactRouter } from '@react-router/dev/vite';
import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { visualizer } from 'rollup-plugin-visualizer';
// Site identity, for manifest.json
import * as SITE from './src/utils/constants/constants.js';
import { HOME_PAGE_URL, PUBLIC_STATIC_ROUTES } from './src/utils/constants/routes.js';
import { helmetData } from './src/utils/data/helmetData.js';

const { CompanyName, CompanyShortName, SITE_LANGUAGE, THEME_COLOUR } = SITE;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// A production build fails when a value the site needs is missing: the API
// address (a site with a server). Fun4Lizz once shipped without it, silently.
// SKIP_ENV_CHECK=1 lets a local test build through.
const requireEnv = () => ({
  name: 'require-env',
  configResolved(config) {
    if (config.command !== 'build' || process.env.SKIP_ENV_CHECK) return;
    const env = loadEnv(config.mode, config.envDir || __dirname, 'VITE_');
    const missing = [];
    if (existsSync(path.resolve(__dirname, 'src/api/client.js')) && !env.VITE_API_URL) {
      missing.push('VITE_API_URL (the server address)');
    }
    if (missing.length) {
      throw new Error(
        `Missing for the production build: ${missing.join(', ')}. Set them in client/.env.production ` +
          '(see client/.env.production.example), or prefix the command with SKIP_ENV_CHECK=1 for a local test build.',
      );
    }
  },
});

// manifest.json from constants.js: served in dev, written to dist/ at build
const SITE_MANIFEST = JSON.stringify(
  {
    name: CompanyName,
    short_name: CompanyShortName,
    description: helmetData[HOME_PAGE_URL].desc,
    lang: SITE_LANGUAGE,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    theme_color: THEME_COLOUR,
    background_color: THEME_COLOUR,
    icons: [
      { src: '/favicon/favicon.ico', sizes: '64x64 32x32 24x24 16x16', type: 'image/x-icon' },
      { src: '/favicon/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/favicon/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    // The first two public pages after home, whichever pages a site keeps
    shortcuts: PUBLIC_STATIC_ROUTES.filter((url) => url !== HOME_PAGE_URL && helmetData[url])
      .slice(0, 2)
      .map((url) => ({ name: helmetData[url].pageName, url })),
  },
  null,
  2,
);

const siteManifest = () => ({
  name: 'site-manifest',
  configureServer(server) {
    server.middlewares.use('/manifest.json', (req, res) => {
      res.setHeader('Content-Type', 'application/manifest+json');
      res.end(SITE_MANIFEST);
    });
  },
  // Once, into the browser build, not the build-time renderer's
  generateBundle() {
    if (this.environment && this.environment.name !== 'client') return;
    this.emitFile({ type: 'asset', fileName: 'manifest.json', source: SITE_MANIFEST });
  },
});

// A NODE_ENV=development line in a client env file makes the build ship React's slow development build
const requireProductionBuild = () => ({
  name: 'require-production-build',
  configResolved(config) {
    if (config.command === 'build' && !config.isProduction) {
      throw new Error(
        'The build is running with NODE_ENV=development, so it would ship React\'s development build. ' +
          'Remove the NODE_ENV line from client/.env.production (Vite sets NODE_ENV itself).',
      );
    }
  },
});

// ANALYZE=true writes dist/stats.html
export default defineConfig({
  plugins: [
    // React Router in framework mode: writes every public page to its own HTML
    // file at build time (react-router.config.js); replaces @vitejs/plugin-react
    reactRouter(),
    requireProductionBuild(),
    requireEnv(),
    siteManifest(),
    process.env.ANALYZE &&
      visualizer({
        filename: 'dist/stats.html',
        gzipSize: true,
        brotliSize: true,
        open: true,
      }),
  ].filter(Boolean),
  server: { port: 5173, open: true },
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  build: {
    target: 'es2019',
    cssCodeSplit: true,
    sourcemap: false,
    modulePreload: { polyfill: false },
    rollupOptions: {
      output: {
        manualChunks(id) {
          // React core in one vendor chunk
          if (id.includes('node_modules')) return 'vendor';

          // Don't manually chunk eager imports (past regression)

          // Let Rollup decide the rest
        },
      },
    },
  },
});
