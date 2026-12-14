// SEO checks on dist/ after the build, or on a deployed site: npm run check:seo -- --live https://example.com
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, resolve } from 'node:path';
// Constants
import { FULL_BUSINESS_URL, pageShotPath } from '../src/utils/constants/constants.js';
import { CLIENT_ONLY_ROUTE_PREFIXES, NOINDEX_PUBLIC_ROUTES, NOT_FOUND_PATH } from '../src/utils/constants/routes.js';
import { MAX_TITLE } from '../src/utils/seo/metaText.js';
import { prerenderRoutes } from './lib/prerenderRoutes.mjs';

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../dist');
const liveFlag = process.argv.indexOf('--live');
// --live on its own checks the site's own address (FULL_BUSINESS_URL)
const liveArg = liveFlag >= 0 ? process.argv[liveFlag + 1] : undefined;
const liveOrigin =
  liveFlag >= 0 ? (liveArg && !liveArg.startsWith('--') ? liveArg : FULL_BUSINESS_URL).replace(/\/+$/, '') : null;

const errors = [];
const warnings = [];
const fail = (where, message) => errors.push(`${where}: ${message}`);
const warn = (where, message) => warnings.push(`${where}: ${message}`);

// Crawlers that must get a 200 (search, AI search, link previews)
const BOTS = {
  Googlebot: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  bingbot: 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
  GPTBot: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)',
  'OAI-SearchBot': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)',
  ClaudeBot: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)',
  PerplexityBot: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)',
  facebookexternalhit: 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
};

// HTML helpers (our own generated markup, so patterns are enough)
const matchAll = (html, pattern) => [...html.matchAll(pattern)];
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'))?.[1];
const decode = (text) =>
  text
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
const textOf = (html) =>
  decode(html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();

// https://x.com and https://x.com/ are the same URL
const sameUrl = (a, b) => {
  try {
    return new URL(a).href === new URL(b).href;
  } catch {
    return false;
  }
};

const isClientOnly = (pathname) =>
  CLIENT_ONLY_ROUTE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

// JSON-LD logo/image URLs (strings, arrays or ImageObjects)
const IMAGE_KEYS = new Set(['logo', 'image']);
const structuredImages = (value, found = []) => {
  if (Array.isArray(value)) value.forEach((item) => structuredImages(item, found));
  else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      if (IMAGE_KEYS.has(key)) {
        [child].flat().forEach((item) => {
          const url = typeof item === 'string' ? item : item?.url;
          if (url) found.push(url);
        });
      }
      structuredImages(child, found);
    }
  }
  return found;
};

// Every @id declared with a @type anywhere in the page's JSON-LD: id -> set of types
const declaredIds = (value, found = new Map()) => {
  if (Array.isArray(value)) value.forEach((item) => declaredIds(item, found));
  else if (value && typeof value === 'object') {
    if (value['@id'] && value['@type']) {
      if (!found.has(value['@id'])) found.set(value['@id'], new Set());
      found.get(value['@id']).add([value['@type']].flat().join('/'));
    }
    Object.values(value).forEach((child) => declaredIds(child, found));
  }
  return found;
};

const isIsoDate = (value) => /^\d{4}-\d{2}-\d{2}T/.test(String(value)) && !Number.isNaN(Date.parse(value));
const ARTICLE_TYPES = ['Article', 'BlogPosting', 'NewsArticle'];

// Each item once, with the first page it appeared on
const firstPageFor = (pages, field) => {
  const seen = new Map();
  for (const [route, page] of pages) for (const item of page[field]) if (!seen.has(item)) seen.set(item, route);
  return seen;
};

const headMetas = (html) => matchAll(html.slice(0, html.search(/<\/head>/i)), /<meta\s[^>]*>/gi).map((m) => m[0]);

// Share image: one, this page's own photo (scripts/screenshot-pages.mjs), the same for twitter
function checkShareImage(where, metas) {
  const content = (tag) => decode(attr(tag, 'content') || '');
  const og = metas.filter((tag) => attr(tag, 'property') === 'og:image').map(content);
  const twitter = metas.filter((tag) => attr(tag, 'name') === 'twitter:image').map(content);
  const own = `${FULL_BUSINESS_URL}${pageShotPath(where)}`;
  if (og.length !== 1) fail(where, `expected one og:image, found ${og.length}`);
  else if (og[0] !== own) fail(where, `og:image is ${og[0]}, expected this page's own photo ${own}`);
  if (twitter.length !== 1 || twitter[0] !== og[0]) {
    fail(where, `twitter:image ${twitter.join(', ') || '(none)'} differs from og:image ${og[0] || '(none)'}`);
  }
}

// ByteToast Studio's own artwork (sha256, SVGs with LF line endings, since git
// can check them out with CRLF): the starter's placeholder logos, favicons and
// old share images. A client site still carrying one shows the studio's logo in
// its tabs, link previews and search results.
const STARTER_HOST = 'bytetoast-studio.com';
const STARTER_ARTWORK = new Set([
  'd6aacc8bfbde095fab33d3869f7b605f77d401fb7ca71c6c9f552c14f211e8e7', // brand/logo.png
  '3f56369dcb97008d0892a33066ddadb7bd482db77cb5488a099675b55f3475f5', // src/assets/images/logos/logo.png
  '4a71978776384689248fc246523d799787de754c69d7626c3683b6242bfaaad4', // brand/og-default.jpg
  '056ef038c06721e1ad3385aa353bc7ad8e8da103b71a83ec1fca0e9b5b0c15f6', // brand/og-default.jpg (older)
  '158ac8ebc77f1ff55f67f8f9bac75d38612b7c103f376dc20638f7e990ca7dca', // pages/404-preview.webp
  'de1941c9985bcba65353db56b47b64498ee46a2daf0320fb394cf08448a21292', // favicon/apple-touch-icon.png
  '3723f725e7b896afa4697e305884b8fcafeed2e2417f4321e6ee4858fd491c69', // favicon/favicon-96x96.png
  '1caecc21b36ebee7ba4492368f47dd3725e5f30a966c005b1ed12510791dc2c9', // favicon/favicon.ico
  '1a2021247807c7f7fa16e8400974173ad07185da929920fce23cbdc48035e351', // favicon/favicon.svg
  'e057ee1251d7114eb56b1f4e6b5a0da3b0e610450eab68b21ab0c89c8047551d', // favicon/web-app-manifest-192x192.png
  'eb62da70f9a8a0da67c4ed87833f4e24d8e2f68cdb78974df9cd2d3bbf487e42', // favicon/web-app-manifest-512x512.png
  '970ed11dbb79207a1ec4a41b03f6f20b8ad231eff29647d2641508e269f2cbab', // logos/bts-toast-icon-1024.png
  '0d55b30e6804ccaddf3c70d468b9a4e0506cc3eedaee824b773577749735f2a2', // logos/byte-toast-studio-logo-*.svg
  '2008fa8660b9952b4bbe11a62a3d19747986cb640d8fdaeca00353b603e315eb',
  'e44ad32c407e2c052aab206f7b0fa06081945d9d8b5f5921f7361eb318f2a631',
  '04569488ae10179195a3fa043914faa68ad3afbde23c5a1ad08dcfd613f28e2d',
  '73c0d9cc19dbb4514783017d8cb387fcb2c67178261caa2044b22ec3c451b873',
  'afe8170d39b5bf7a96f35ce66278a8f7efcffa9489b8676dcd90482894d1b147',
  '25e8a1160c0a4130e83b55e31744f74ba98bbe5865a301b5cae8f97e2271a6c7',
  '3cfbc553c6e649feea85e8d26a474c370cbd7f4fe438407370f6ef79e2220302',
]);
const IMAGE_FILE = /\.(png|jpe?g|webp|avif|gif|svg|ico)$/i;

// Only ByteToast's own site may ship ByteToast's artwork
async function checkStarterArtwork() {
  if (new URL(FULL_BUSINESS_URL).hostname.replace(/^www\./, '') === STARTER_HOST) return;
  for (const entry of await readdir(dist, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !IMAGE_FILE.test(entry.name)) continue;
    const file = join(entry.parentPath, entry.name);
    const bytes = await readFile(file);
    const content = /\.svg$/i.test(entry.name) ? bytes.toString('utf8').replace(/\r\n/g, '\n') : bytes;
    const hash = createHash('sha256').update(content).digest('hex');
    if (STARTER_ARTWORK.has(hash) || /byte.?toast|bts-toast/i.test(entry.name)) {
      fail(`dist/${relative(dist, file).replaceAll('\\', '/')}`, "is ByteToast Studio's starter artwork: replace it with the client's own");
    }
  }
}

// One indexable page: its own head, one h1, real content, honest structured data
function checkPage(where, html, expectedUrl, origin) {
  const headEnd = html.search(/<\/head>/i);
  const head = html.slice(0, headEnd);
  const body = html.slice(headEnd);
  const metas = matchAll(head, /<meta\s[^>]*>/gi).map((m) => m[0]);
  const named = (name) => metas.filter((tag) => attr(tag, 'name') === name);
  const property = (name) => metas.filter((tag) => attr(tag, 'property') === name);

  const titles = matchAll(head, /<title[^>]*>([\s\S]*?)<\/title>/gi).map((m) => decode(m[1]).trim());
  if (titles.length !== 1 || !titles[0]) fail(where, `expected one <title>, found ${titles.length}`);
  else if (titles[0].length > MAX_TITLE) warn(where, `title is ${titles[0].length} characters, so results cut it (limit ${MAX_TITLE})`);

  const descriptions = named('description').map((tag) => decode(attr(tag, 'content') || ''));
  if (descriptions.length !== 1 || !descriptions[0]) fail(where, `expected one meta description, found ${descriptions.length}`);

  const robots = named('robots').map((tag) => attr(tag, 'content') || '');
  if (robots.length > 1) fail(where, `${robots.length} robots tags`);
  if (robots.some((value) => /noindex/i.test(value))) fail(where, `in the sitemap but robots is "${robots.join(', ')}"`);

  const canonicals = matchAll(head, /<link\s[^>]*rel="canonical"[^>]*>/gi).map((m) => attr(m[0], 'href'));
  if (canonicals.length !== 1) fail(where, `expected one canonical, found ${canonicals.length}`);
  else if (sameUrl(canonicals[0], expectedUrl) === false) fail(where, `canonical is ${canonicals[0]}, expected ${expectedUrl}`);

  checkShareImage(where, metas);

  const h1Count = matchAll(body, /<h1[\s>]/gi).length;
  if (h1Count !== 1) fail(where, `expected one <h1>, found ${h1Count}`);

  const main = body.match(/<main[\s\S]*<\/main>/i)?.[0] || '';
  const mainText = textOf(main);
  if (mainText.length < 40) fail(where, `main content is only ${mainText.length} characters (did it render?)`);
  else if (mainText.length < 200) warn(where, `thin page: ${mainText.length} characters in <main> (did its data load?)`);

  // Structured data: valid, and only describing what's on the page
  const blocks = matchAll(html, /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)
    .map((m) => {
      try {
        return JSON.parse(m[1]);
      } catch {
        fail(where, 'invalid JSON-LD');
        return null;
      }
    })
    .filter(Boolean)
    .flatMap((block) => block['@graph'] ?? [block]);

  const breadcrumbLists = blocks.filter((block) => block['@type'] === 'BreadcrumbList');
  const trail = body.match(/<nav[^>]*aria-label="Breadcrumb"[\s\S]*?<\/nav>/i)?.[0];
  if (breadcrumbLists.length > 1) fail(where, `${breadcrumbLists.length} BreadcrumbLists`);
  if (breadcrumbLists.length && !trail) fail(where, 'BreadcrumbList with no visible trail');
  if (trail && !breadcrumbLists.length) fail(where, 'visible breadcrumb trail with no BreadcrumbList');
  if (trail && breadcrumbLists.length) {
    const shown = matchAll(trail, /<(a|span aria-current="page")[^>]*>([\s\S]*?)<\/(a|span)>/gi).map((m) => textOf(m[2]));
    const items = breadcrumbLists[0].itemListElement || [];
    const listed = items.map((item) => item.name);
    if (shown.join(' / ') !== listed.join(' / ')) fail(where, `breadcrumb trail "${shown.join(' / ')}" differs from its data "${listed.join(' / ')}"`);
    for (const item of items) {
      if (!String(item.item).startsWith(origin) || String(item.item).includes('#')) fail(where, `breadcrumb item ${item.item} isn't an absolute URL on this site`);
    }
  }

  const bodyText = textOf(body);
  for (const faq of blocks.filter((block) => block['@type'] === 'FAQPage')) {
    for (const question of faq.mainEntity || []) {
      if (!bodyText.includes(question.name)) fail(where, `FAQ markup question isn't on the page: "${question.name}"`);
    }
  }
  if (blocks.some((block) => block.aggregateRating || block['@type'] === 'Review')) {
    fail(where, 'review/rating markup (Google ignores ratings a business hosts about itself)');
  }

  // One thing per @id: the same id as two types splits it into two entities
  for (const [id, types] of declaredIds(blocks)) {
    if (types.size > 1) fail(where, `${id} is declared as ${[...types].join(' and ')}`);
  }

  // Articles: real dates, headline = h1, an absolute image, a named author
  if (property('og:type').some((tag) => attr(tag, 'content') === 'article')) {
    const published = property('article:published_time').map((tag) => attr(tag, 'content') || '');
    if (published.length !== 1 || !isIsoDate(published[0])) {
      fail(where, `article:published_time is "${published.join(', ')}", expected one ISO date`);
    }
    const articles = blocks.filter((block) => ARTICLE_TYPES.includes(block['@type']));
    if (articles.length !== 1) fail(where, `expected one Article/BlogPosting block, found ${articles.length}`);
    else {
      const [article] = articles;
      const h1 = textOf(body.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || '');
      if (article.headline !== h1) fail(where, `article headline "${article.headline}" differs from the h1 "${h1}"`);
      if (!isIsoDate(article.datePublished)) fail(where, `article datePublished "${article.datePublished}" isn't an ISO date`);
      if (article.dateModified && !isIsoDate(article.dateModified)) fail(where, `article dateModified "${article.dateModified}" isn't an ISO date`);
      const images = [article.image].flat().map((image) => (typeof image === 'string' ? image : image?.url)).filter(Boolean);
      if (!images.length || images.some((url) => !/^https?:\/\//i.test(url))) fail(where, 'article image must be an absolute URL');
      if (!article.author?.name) fail(where, 'article author has no name');
    }
  }

  // Internal links, for the link check
  const links = matchAll(body, /<a\s[^>]*href="([^"]+)"/gi)
    .map((m) => decode(m[1]))
    .filter((href) => (href.startsWith('/') && !href.startsWith('//')) || href.startsWith(origin))
    .map((href) => new URL(href, origin).pathname.replace(/\/+$/, '') || '/');

  // Share and structured-data images on this site, for the image check
  const images = [
    ...[...property('og:image'), ...named('twitter:image'), ...property('twitter:image')].map((tag) => decode(attr(tag, 'content') || '')),
    ...structuredImages(blocks),
  ]
    .filter((url) => url.startsWith(`${origin}/`))
    .map((url) => decodeURIComponent(new URL(url).pathname));

  return { title: titles[0], description: descriptions[0], links, images: [...new Set(images)] };
}

function checkUnique(pages) {
  for (const field of ['title', 'description']) {
    const seen = new Map();
    for (const [where, page] of pages) {
      if (!page[field]) continue;
      if (seen.has(page[field])) fail(where, `same ${field} as ${seen.get(page[field])}`);
      else seen.set(page[field], where);
    }
  }
}

const sitemapLocs = (xml) => matchAll(xml, /<loc>([^<]+)<\/loc>/g).map((m) => m[1].trim());

// robots.txt read the way crawlers do: each bot obeys its own group, else the '*' group
function checkRobots(where, text, origin) {
  if (!text.includes(`Sitemap: ${origin}/sitemap.xml`)) fail(where, `missing "Sitemap: ${origin}/sitemap.xml"`);

  const groups = [];
  let current = null;
  let readingAgents = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    const colon = line.indexOf(':');
    if (colon < 0) continue;
    const key = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();
    if (key === 'user-agent') {
      if (!readingAgents) groups.push((current = { agents: [], disallow: [] }));
      current.agents.push(value.toLowerCase());
      readingAgents = true;
    } else {
      readingAgents = false;
      if (key === 'disallow' && current) current.disallow.push(value);
    }
  }

  const groupFor = (bot) =>
    groups.find((group) => group.agents.includes(bot.toLowerCase())) ?? groups.find((group) => group.agents.includes('*'));
  for (const bot of ['*', ...Object.keys(BOTS)]) {
    if (groupFor(bot)?.disallow.includes('/')) fail(where, `blocks ${bot === '*' ? 'every crawler' : bot} from the whole site`);
  }
}

// dist/ after the build
async function checkDist() {
  const read = (file) => readFile(resolve(dist, file), 'utf8');
  if (!existsSync(resolve(dist, 'app-shell.html'))) {
    console.warn('⚠️  dist/ was not pre-rendered (SKIP_PRERENDER?), skipping the SEO page checks');
    return;
  }

  const locs = sitemapLocs(await read('sitemap.xml'));
  const routes = new Set();
  const pages = [];

  for (const loc of locs) {
    if (!loc.startsWith(`${FULL_BUSINESS_URL}/`) && loc !== FULL_BUSINESS_URL) fail('sitemap.xml', `${loc} isn't on ${FULL_BUSINESS_URL}`);
    const route = new URL(loc).pathname.replace(/\/+$/, '') || '/';
    routes.add(route);
    const file = route === '/' ? 'index.html' : `${route.slice(1)}.html`;
    if (!existsSync(resolve(dist, file))) {
      fail(route, `in the sitemap but dist/${file} wasn't pre-rendered`);
      continue;
    }
    pages.push([route, checkPage(route, await read(file), loc, FULL_BUSINESS_URL)]);
  }
  checkUnique(pages);

  for (const [route, page] of pages) {
    for (const link of new Set(page.links)) {
      const isFile = link !== '/' && existsSync(resolve(dist, link.slice(1)));
      const isNoindexPage = NOINDEX_PUBLIC_ROUTES.includes(link);
      if (!routes.has(link) && !isFile && !isNoindexPage && !isClientOnly(link)) fail(route, `links to ${link}, which is no page`);
    }
  }
  for (const [image, route] of firstPageFor(pages, 'images')) {
    if (!existsSync(resolve(dist, image.slice(1)))) fail(route, `share/structured-data image ${image} isn't in dist/`);
  }

  // A photo of every page the build wrote out, each sharing its own: the
  // sitemap's pages above, then the rest (noindex and thin tag pages, the not-found page)
  for (const route of await prerenderRoutes()) {
    const photo = pageShotPath(route);
    if (!existsSync(resolve(dist, photo.slice(1)))) fail(route, `no photo at dist${photo}`);
    if (routes.has(route)) continue;
    const file = route === NOT_FOUND_PATH ? '404.html' : `${route.slice(1)}.html`;
    if (existsSync(resolve(dist, file))) checkShareImage(route, headMetas(await read(file)));
  }
  await checkStarterArtwork();

  const notFound = await read('404.html');
  if (!/<meta[^>]*name="robots"[^>]*content="noindex/i.test(notFound)) fail('404.html', 'not noindex');
  if (/rel="canonical"/i.test(notFound)) fail('404.html', 'has a canonical');
  if (!/name="robots" content="noindex/i.test(await read('app-shell.html'))) fail('app-shell.html', 'not noindex');
  if (CLIENT_ONLY_ROUTE_PREFIXES.length && !(await read('.htaccess')).includes('/app-shell.html')) {
    fail('.htaccess', 'no app shell rules');
  }
  if (existsSync(resolve(dist, '.htaccess')) && (await read('.htaccess')).includes('#__CLIENT_ONLY_REWRITES__')) {
    fail('.htaccess', 'browser-only rewrites were never filled in');
  }
  checkRobots('robots.txt', await read('robots.txt'), FULL_BUSINESS_URL);

  return pages.length;
}

// A deployed site
async function checkLive(origin) {
  const get = (url, options = {}) =>
    fetch(url, { redirect: 'manual', ...options, headers: { 'user-agent': BOTS.Googlebot, ...options.headers } });
  const { hostname } = new URL(origin);

  const sitemap = await get(`${origin}/sitemap.xml`);
  if (sitemap.status !== 200) {
    fail('/sitemap.xml', `status ${sitemap.status}`);
    return 0;
  }
  const locs = sitemapLocs(await sitemap.text());
  const routes = new Set();
  const pages = [];
  const assets = new Map(); // /assets/ file -> first page that loads it

  // The live sitemap must be this build's, or an older upload (or the host's
  // cache of one) is still being served
  if (existsSync(resolve(dist, 'sitemap.xml'))) {
    const built = sitemapLocs(await readFile(resolve(dist, 'sitemap.xml'), 'utf8')).sort();
    if (JSON.stringify(built) !== JSON.stringify([...locs].sort())) {
      fail('sitemap.xml', `the live sitemap (${locs.length} addresses) is not this build's (${built.length}): an older upload or a cached copy is live`);
    }
  }

  for (const loc of locs) {
    const route = new URL(loc).pathname.replace(/\/+$/, '') || '/';
    routes.add(route);
    const res = await get(loc);
    if (res.status !== 200) {
      fail(route, `status ${res.status}${res.headers.get('location') ? ` -> ${res.headers.get('location')}` : ''}`);
      continue;
    }
    if (/noindex/i.test(res.headers.get('x-robots-tag') || '')) fail(route, 'X-Robots-Tag noindex header');
    const html = await res.text();
    for (const [, file] of html.matchAll(/["'(](\/assets\/[^"')\s]+\.(?:js|css))["')]/g)) {
      if (!assets.has(file)) assets.set(file, route);
    }
    pages.push([route, checkPage(route, html, loc, origin)]);
  }
  checkUnique(pages);

  // Stale cache: a page whose scripts or styles 404 draws blank. On cPanel
  // that means old assets/ files were deleted or the host's page cache is old.
  for (const [file, route] of assets) {
    const res = await get(`${origin}${file}`, { method: 'HEAD' });
    if (res.status !== 200) fail(route, `loads ${file}, which returns ${res.status} (stale cache or missing upload)`);
  }

  // Links not in the sitemap: 200 or one redirect
  const extra = new Set(pages.flatMap(([, page]) => page.links).filter((link) => !routes.has(link)));
  for (const link of extra) {
    const res = await get(`${origin}${link}`);
    if (res.status >= 400) fail(link, `linked from the site but returns ${res.status}`);
  }
  for (const [image, route] of firstPageFor(pages, 'images')) {
    const res = await get(`${origin}${image}`, { method: 'HEAD' });
    if (res.status !== 200) fail(route, `share/structured-data image ${image} returns ${res.status}`);
  }

  const missing = await get(`${origin}/__seo-check-missing-page__`);
  if (missing.status !== 404) fail('unknown URL', `returns ${missing.status}, expected 404 (soft 404)`);

  const firstPage = [...routes].find((route) => route !== '/');
  if (firstPage) {
    const slashed = await get(`${origin}${firstPage}/`);
    if (slashed.status === 200) fail(`${firstPage}/`, 'trailing-slash copy returns 200 (should 301 to the page)');
    // The file behind the page is not a second address for it
    const asFile = await get(`${origin}${firstPage}.html`);
    if (![301, 308].includes(asFile.status) || new URL(asFile.headers.get('location') || '/', origin).pathname !== firstPage) {
      fail(`${firstPage}.html`, `returns ${asFile.status}, expected a 301 to ${firstPage}`);
    }
  }
  const indexFile = await get(`${origin}/index.html`);
  if (![301, 308].includes(indexFile.status) || new URL(indexFile.headers.get('location') || '', origin).pathname !== '/') {
    fail('/index.html', `returns ${indexFile.status}, expected a 301 to /`);
  }
  // No folder listings
  const folder = await get(`${origin}/assets/`);
  if (folder.status === 200) fail('/assets/', 'returns 200: folder listing is on (Options -Indexes)');

  const redirectsHere = async (label, url) => {
    try {
      const res = await get(url);
      const location = res.headers.get('location') || '';
      if (![301, 308].includes(res.status) || !location.startsWith(origin)) {
        fail(label, `${url} returns ${res.status}${location ? ` -> ${location}` : ''}, expected a 301 to ${origin}`);
      }
    } catch (err) {
      warn(label, `${url} unreachable (${err.cause?.code || err.message})`);
    }
  };
  // The other host 301s to the canonical one, whichever of the two is canonical
  if (!hostname.startsWith('www.')) await redirectsHere('www', `https://www.${hostname}/`);
  else await redirectsHere('bare domain', `https://${hostname.slice(4)}/`);
  await redirectsHere('http', `http://${hostname}/`);

  const robots = await get(`${origin}/robots.txt`);
  const robotsText = robots.status === 200 ? await robots.text() : '';
  checkRobots('/robots.txt', robotsText, origin);

  for (const [bot, userAgent] of Object.entries(BOTS)) {
    const res = await get(`${origin}/`, { headers: { 'user-agent': userAgent } });
    if (res.status !== 200) fail(bot, `home page returns ${res.status}`);
  }

  return pages.length;
}

const checked = liveOrigin ? await checkLive(liveOrigin) : await checkDist();

for (const line of warnings) console.warn(`⚠️  ${line}`);
if (errors.length) {
  console.error(`❌ SEO check failed (${errors.length}):\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
if (checked !== undefined) console.log(`✅ SEO check passed (${checked} pages${liveOrigin ? ` on ${liveOrigin}` : ' in dist/'})`);
