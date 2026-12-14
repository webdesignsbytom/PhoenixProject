// scripts/screenshot-pages.mjs
//
// Runs after the pages are laid out and their CSS inlined (finish-build,
// inline-critical). It serves dist/ the way the host does, opens every
// pre-rendered page in headless Chromium at 1200x630, and saves what a visitor first sees:
//
//   dist/pages/<page>.jpg      each page's share image (home.jpg for /,
//                              blog/<slug>.jpg for a post); HelmetItem points
//                              the page's og:image and twitter:image at it
//   dist/brand/og-default.jpg  a copy of the home page's photo: the share image
//                              for anything without its own
//
// The photos are taken fresh on every build, so they always show the pages as
// they are. Needs Playwright's Chromium (also used by npm run test:e2e):
//   npx playwright install chromium
import { existsSync } from 'node:fs';
import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { chromium } from '@playwright/test';
import {
  OG_DEFAULT_PATH,
  SHARE_IMAGE_SIZE,
  pageShotPath,
} from '../src/utils/constants/constants.js';
import { HOME_PAGE_URL } from '../src/utils/constants/routes.js';
import { DIST, createDistServer } from './lib/distServer.mjs';
import { prerenderRoutes } from './lib/prerenderRoutes.mjs';

const AT_ONCE = 4; // pages photographed side by side
const SETTLE_MS = 1500; // entrance animations finish before the photo
const JPEG_QUALITY = 82;

if (!existsSync(join(DIST, 'app-shell.html'))) {
  console.warn('⚠️  dist/ was not pre-rendered (SKIP_PRERENDER?), skipping the page photos');
  process.exit(0);
}

const routes = await prerenderRoutes();
const server = createDistServer();
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

let browser;
try {
  browser = await chromium.launch();
} catch (err) {
  server.close();
  console.error(`❌ Page photos need Playwright's Chromium. Run: npx playwright install chromium\n${err.message}`);
  process.exit(1);
}

const context = await browser.newContext({
  viewport: SHARE_IMAGE_SIZE,
  deviceScaleFactor: 1,
});

const failed = [];
async function photograph(route) {
  const page = await context.newPage();
  try {
    const res = await page.goto(`${origin}${route}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    if (!res?.ok()) throw new Error(`returned ${res?.status()}`);
    // An image or script from another site can hold these up: photograph what's there
    await page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(SETTLE_MS);
    const file = join(DIST, pageShotPath(route));
    await mkdir(dirname(file), { recursive: true });
    await page.screenshot({ path: file, type: 'jpeg', quality: JPEG_QUALITY });
  } catch (err) {
    failed.push(`${route}: ${err.message.split('\n')[0]}`);
  } finally {
    await page.close();
  }
}

try {
  const queue = [...routes];
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      while (queue.length) await photograph(queue.shift());
    }),
  );
} finally {
  await browser.close();
  server.close();
}

if (failed.length) {
  console.error(`❌ Page photos failed (${failed.length}):\n  ${failed.join('\n  ')}`);
  process.exit(1);
}

// The default share image is the home page's photo
const defaultImage = join(DIST, OG_DEFAULT_PATH);
await mkdir(dirname(defaultImage), { recursive: true });
await copyFile(join(DIST, pageShotPath(HOME_PAGE_URL)), defaultImage);

console.log(`✅ ${routes.length} page photos in dist/pages/, home page copied to dist${OG_DEFAULT_PATH}`);
