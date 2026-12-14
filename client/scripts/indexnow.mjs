// scripts/indexnow.mjs (ported from Princess Rose)
//
// Tells IndexNow which pages changed, so Bing (which also feeds ChatGPT
// search), Yandex, Seznam, Naver and Yep recrawl them in minutes instead of
// weeks. Google does not use IndexNow; Search Console covers Google.
// SEO-PLAYBOOK.md, Part 1, rule 6.29.
//
// Run it AFTER uploading a build, never before (it reads the live site).
// `npm run after-upload` runs the live checks first, then this:
//
//   npm run indexnow             pages whose <lastmod> changed since last time
//   npm run indexnow:all         every page (first run, or to resend everything)
//   npm run indexnow -- --dry-run    show what would be sent, send nothing
//
// The source of truth is the LIVE sitemap, so only pages that are actually
// deployed are ever sent. It refuses to send when:
//   - there is no key yet (npm run indexnow:key makes one), or it isn't live, or
//   - the live sitemap is not this build's (an older upload is still up).
// What was sent, and with which lastmod, is kept in scripts/indexnow-sent.json.
// Commit that file so the next run, from any machine, knows what is new.
import { existsSync } from 'node:fs';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { CompanyShortName, FULL_BUSINESS_URL } from '../src/utils/constants/constants.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const SENT_FILE = resolve(__dirname, 'indexnow-sent.json');
const BUILT_SITEMAP = resolve(__dirname, '../dist/sitemap.xml');

const site = FULL_BUSINESS_URL.replace(/\/$/, '');
const host = new URL(site).host;
// Some hosts' firewalls reject generic clients; a named one gets through
const USER_AGENT = `${CompanyShortName.replace(/[^A-Za-z0-9]+/g, '')}-IndexNow/1.0 (+${site}/)`;

const args = new Set(process.argv.slice(2));
const sendAll = args.has('--all');
const dryRun = args.has('--dry-run');

function die(message) {
  console.error(`❌ ${message}`);
  process.exit(1);
}

async function get(url) {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(20000) });
  return { status: res.status, text: await res.text() };
}

const sitemapEntries = (xml) =>
  [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block]) => ({
    url: block.match(/<loc>([^<]+)<\/loc>/)?.[1],
    lastmod: block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] || null,
  }));

// 1. The key: the one file in public/ named <32 hex characters>.txt, whose
//    content is its own name. It is public by design, not a secret.
const keyFiles = (await readdir(resolve(__dirname, '../public'))).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (keyFiles.length !== 1) {
  die(`expected one IndexNow key file in public/, found ${keyFiles.length}. Run npm run indexnow:key, rebuild and upload.`);
}
const key = keyFiles[0].replace(/\.txt$/, '');
const keyLocation = `${site}/${key}.txt`;

// 2. The key must be live, or every engine rejects the submission.
const keyCheck = await get(keyLocation);
if (keyCheck.status !== 200 || keyCheck.text.trim() !== key) {
  die(`the key file is not live yet (${keyLocation} answered ${keyCheck.status}). Upload dist/ first, then run this again.`);
}

// 3. The live sitemap, which must be this build's.
const sitemap = await get(`${site}/sitemap.xml`);
if (sitemap.status !== 200) die(`live sitemap answered ${sitemap.status}`);
const live = sitemapEntries(sitemap.text);
if (!existsSync(BUILT_SITEMAP)) die('dist/sitemap.xml is missing: run npm run build first');
const built = sitemapEntries(await readFile(BUILT_SITEMAP, 'utf8'));
const urls = (list) => JSON.stringify(list.map((u) => u.url).sort());
if (urls(live) !== urls(built)) {
  die('the live sitemap does not match this build, so an older upload (or a cached copy) is still up.');
}

// 4. Which pages to send.
let sent = {};
try {
  sent = JSON.parse(await readFile(SENT_FILE, 'utf8'));
} catch {
  // Nothing sent yet.
}
const toSend = live.filter((u) => sendAll || !(u.url in sent) || sent[u.url] !== u.lastmod);
if (toSend.length === 0) {
  console.log('✅ Nothing has changed since the last submission.');
  process.exit(0);
}

console.log(`${dryRun ? 'Would send' : 'Sending'} ${toSend.length} URL(s) to IndexNow:`);
for (const u of toSend) console.log(`   ${u.url}  (lastmod ${u.lastmod || 'none'})`);
if (dryRun) process.exit(0);

// 5. Submit (up to 10,000 URLs per request).
const res = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'User-Agent': USER_AGENT },
  body: JSON.stringify({ host, key, keyLocation, urlList: toSend.map((u) => u.url) }),
  signal: AbortSignal.timeout(20000),
});

// 200: accepted. 202: accepted, key check still pending. Anything else failed.
if (res.status !== 200 && res.status !== 202) {
  die(`IndexNow answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

for (const u of toSend) sent[u.url] = u.lastmod;
await writeFile(SENT_FILE, `${JSON.stringify(sent, null, 2)}\n`, 'utf8');
console.log(`✅ IndexNow accepted ${toSend.length} URL(s) (HTTP ${res.status}). Commit scripts/indexnow-sent.json.`);
