// `npm run indexnow:key`: makes this site's IndexNow key, once.
//
// The key is public by design (IndexNow fetches it from the site to check the
// sender owns it): public/<32 hex characters>.txt, containing its own name.
// Each site needs its own, so the starter ships none. Rebuild and upload
// after making it, then `npm run indexnow:all` sends every page once.
import { randomBytes } from 'node:crypto';
import { readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const publicDir = resolve(dirname(fileURLToPath(import.meta.url)), '../public');
const existing = (await readdir(publicDir)).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (existing.length) {
  console.log(`✅ This site already has an IndexNow key: public/${existing[0]}`);
  process.exit(0);
}
const key = randomBytes(16).toString('hex');
await writeFile(resolve(publicDir, `${key}.txt`), key, 'utf8');
console.log(`✅ Made public/${key}.txt. Rebuild, upload, then run npm run indexnow:all.`);
