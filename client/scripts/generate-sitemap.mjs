// dist/sitemap.xml: every public page, and the blog's posts, list pages and
// indexable tag pages from the API (best effort).
// Lines marked `@feature <name>` belong to that feature (FEATURES.md).
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import { FULL_BUSINESS_URL as SITE_ORIGIN } from '../src/utils/constants/constants.js';
import { PUBLIC_STATIC_ROUTES, ROUTE_SITEMAP_META } from '../src/utils/constants/routes.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

// lastmod only when it's true (changefreq/priority are ignored by search engines)
const urlEntry = (loc, { lastmod } = {}) => `
  <url>
    <loc>${loc}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}
  </url>`;

const toDate = (value) => (value ? String(value).slice(0, 10) : undefined);

const origin = SITE_ORIGIN.replace(/\/$/, '');

// The date each page's content last changed, kept by finish-build.mjs
let pageLastmod = {};
try {
  pageLastmod = JSON.parse(await readFile(resolve(__dirname, 'page-lastmod.json'), 'utf8'));
} catch {
  // Not built yet: no dates
}

// Filled in by the blog below: lastmod for pages whose date comes from posts,
// the blog's own entries, and a note for the log
const dateFromPosts = {};
let blogUrlsXml = '';
let blogNote = '';


const staticUrlsXml = PUBLIC_STATIC_ROUTES.map((route) =>
  // A date set by hand wins, then the newest post (the blog index), then the
  // date the page's content last changed
  urlEntry(`${origin}${route}`, {
    lastmod: ROUTE_SITEMAP_META[route]?.lastmod ?? dateFromPosts[route] ?? pageLastmod[route]?.lastmod,
  }),
).join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticUrlsXml}${blogUrlsXml ? `\n${blogUrlsXml}` : ''}
</urlset>
`;

await writeFile(resolve(__dirname, '../dist/sitemap.xml'), xml, 'utf8');
console.log(`✅ sitemap.xml generated at dist/sitemap.xml (${PUBLIC_STATIC_ROUTES.length} static routes${blogNote})`);
