// scripts/finish-build.mjs
//
// Runs first after `react-router build`, which has written every public page
// to dist/client/<page>/index.html. It lays the build out the way the hosts'
// rules expect (public/.htaccess), the same layout the old
// headless-browser pre-render produced:
//
//   1. dist/client becomes dist (the build-time renderer in dist/server is
//      not needed once the pages are written).
//   2. <page>/index.html becomes <page>.html, so /about is served from
//      about.html with no trailing slash (the site's canonical addresses).
//   3. The not-found page, pre-rendered as /404, becomes 404.html with no
//      canonical or og:url: it is served for many addresses.
//   4. React Router's __spa-fallback.html becomes app-shell.html, the page
//      the hosts serve for account, admin and email-link addresses.
//   5. The hosting rules for those addresses are written into .htaccess
//      (Apache).
//   6. Each public page's visible content is fingerprinted and the date it
//      last changed kept in scripts/page-lastmod.json, which
//      generate-sitemap.mjs uses for <lastmod> (and npm run indexnow for what
//      to send). A rebuild alone never moves a date. Commit that file.
//
// It replaces scripts/prerender.mjs, which drew every page in a browser
// after a plain Vite build. React Router now writes the HTML itself.
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readdir, readFile, rename, rm, rmdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLIENT_ONLY_ROUTE_PREFIXES, PUBLIC_STATIC_ROUTES } from '../src/utils/constants/routes.js';
import { NOT_FOUND_PATH } from './lib/prerenderRoutes.mjs';

const scripts = dirname(fileURLToPath(import.meta.url));
const dist = resolve(scripts, '..', 'dist');
const LASTMOD_FILE = join(scripts, 'page-lastmod.json');
const client = join(dist, 'client');
const APP_SHELL = 'app-shell.html';
const HTACCESS_MARKER = '#__CLIENT_ONLY_REWRITES__';

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// 1. dist/client -> dist
if (!existsSync(client)) throw new Error('dist/client is missing: run `react-router build` first');
for (const name of await readdir(client)) await rename(join(client, name), join(dist, name));
await rmdir(client);
await rm(join(dist, 'server'), { recursive: true, force: true });

// 2. <page>/index.html -> <page>.html, deepest first so /blog/<post> moves before /blog
let pages = 0;
async function flatten(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && entry.name !== 'assets') await flatten(join(dir, entry.name));
  }
  if (dir === dist) return;
  const page = join(dir, 'index.html');
  if (!existsSync(page)) return;
  await rename(page, `${dir}.html`);
  pages += 1;
  if ((await readdir(dir)).length === 0) await rmdir(dir);
}
await flatten(dist);

// 3. The not-found page
const notFoundName = NOT_FOUND_PATH.slice(1);
await rm(join(dist, `${notFoundName}.data`), { force: true });
const notFound = (await readFile(join(dist, `${notFoundName}.html`), 'utf8'))
  .replace(/<link rel="canonical"[^>]*>/gi, '')
  .replace(/<meta property="og:url"[^>]*>/gi, '');
if (!/<meta name="robots" content="noindex/i.test(notFound)) throw new Error('the not-found page is not noindex');
await writeFile(join(dist, '404.html'), notFound);
if (notFoundName !== '404') await rm(join(dist, `${notFoundName}.html`));

// 4. The app shell
await rename(join(dist, '__spa-fallback.html'), join(dist, APP_SHELL));

// 5. Apache (.htaccess) rules for pages that aren't files
const prefixes = CLIENT_ONLY_ROUTE_PREFIXES.map((prefix) => prefix.replace(/^\//, ''));

const htaccessPath = join(dist, '.htaccess');
if (existsSync(htaccessPath)) {
  const htaccess = await readFile(htaccessPath, 'utf8');
  if (!htaccess.includes(HTACCESS_MARKER)) throw new Error(`.htaccess is missing ${HTACCESS_MARKER}`);
  // With no browser-only pages, no rule: an empty list would make the pattern match every address
  const rule = prefixes.length
    ? `RewriteRule ^(${prefixes.map(escapeRegex).join('|')})(/.*)?$ /${APP_SHELL} [L]`
    : '# No browser-only pages: every unknown address gets 404.html';
  await writeFile(htaccessPath, htaccess.replace(HTACCESS_MARKER, rule));
}

// 6. A page's <lastmod> moves only when what it says changes, never just
//    because the site was rebuilt (SEO-PLAYBOOK.md, Part 2, section 6). The
//    fingerprint is the title, the description, the text in <main> and the
//    images in <main> (their hashed file names change with their content).
const textOf = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const fingerprint = (html) => {
  const main = html.match(/<main[\s\S]*?<\/main>/i)?.[0] || '';
  return [
    html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] || '',
    html.match(/<meta name="description" content="([^"]*)"/i)?.[1] || '',
    textOf(main),
    [...main.matchAll(/<img[^>]+src="([^"]+)"/gi)].map((m) => m[1].split('/').pop()).join('|'),
  ].join('\n');
};

let previous = {};
try {
  previous = JSON.parse(await readFile(LASTMOD_FILE, 'utf8'));
} catch {
  // First build: every page is dated today
}
const today = new Date().toISOString().slice(0, 10);
const lastmods = {};
let changed = 0;
for (const route of PUBLIC_STATIC_ROUTES) {
  const file = join(dist, route === '/' ? 'index.html' : `${route.slice(1)}.html`);
  if (!existsSync(file)) continue;
  const hash = createHash('sha256').update(fingerprint(await readFile(file, 'utf8'))).digest('hex').slice(0, 16);
  if (previous[route]?.hash === hash) lastmods[route] = previous[route];
  else {
    lastmods[route] = { hash, lastmod: today };
    changed += 1;
  }
}
await writeFile(LASTMOD_FILE, `${JSON.stringify(lastmods, null, 2)}\n`, 'utf8');

console.log(`✅ ${pages} pre-rendered pages laid out as <page>.html, plus 404.html and ${APP_SHELL}`);
console.log(`✅ page-lastmod.json: ${changed} page(s) changed since the last build`);
