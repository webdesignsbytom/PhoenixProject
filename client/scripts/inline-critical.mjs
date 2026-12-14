// Inline critical CSS into every built page (runs after finish-build.mjs)
import fs from 'node:fs/promises';
import path from 'node:path';
// Beasties: the maintained fork of Google's archived Critters (same options)
import Beasties from 'beasties';

const outDir = path.resolve('dist');

async function findHtmlFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'assets') files.push(...(await findHtmlFiles(full)));
    } else if (entry.name.endsWith('.html')) {
      files.push(full);
    }
  }

  return files;
}

const beasties = new Beasties({
  path: outDir,
  publicPath: '/',
  preload: 'swap',
  inlineFonts: true,
  pruneSource: false,
  compress: true,
  logLevel: 'error', // it can't parse a few modern selectors; harmless
});

async function run() {
  const htmlFiles = await findHtmlFiles(outDir);

  for (const filePath of htmlFiles) {
    const html = await fs.readFile(filePath, 'utf8');
    const processed = await beasties.process(html);
    await fs.writeFile(filePath, processed);
  }

  console.log(
    `✅ Inlined critical CSS into ${htmlFiles.length} HTML file(s)`
  );
}

run().catch((e) => {
  console.error('❌ Inlining critical CSS failed:', e);
  process.exit(1);
});
