// dist/robots.txt: everything crawlable except the signed-in pages.
// Lines marked `@feature <name>` belong to that feature (FEATURES.md).
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import { FULL_BUSINESS_URL as SITE_ORIGIN } from '../src/utils/constants/constants.js';
import * as ROUTES from '../src/utils/constants/routes.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Private/admin routes to disallow (any a site has removed are skipped)
const disallowedRoutes = [
  ROUTES.ADMIN_PAGE_URL,
  ROUTES.ACCOUNT_PAGE_URL,
  ROUTES.BLOG_ADMIN_PAGE_URL,
  ROUTES.CREATE_BLOG_POST_PAGE_URL,
  ROUTES.EDIT_BLOG_POST_PAGE_URL,
  ROUTES.BOOKING_ADMIN_PAGE_URL,
  ROUTES.NEWSLETTER_ADMIN_PAGE_URL,
].filter(Boolean);

const disallowLines = disallowedRoutes.map((route) => `Disallow: ${route}`).join('\n');

const txt = `# https://www.robotstxt.org/robotstxt.html
# Generated at build time by scripts/generate-robots.mjs — do not edit dist/robots.txt directly.

User-agent: *
Allow: /
${disallowLines ? `\n${disallowLines}\n` : ''}
Sitemap: ${SITE_ORIGIN.replace(/\/$/, '')}/sitemap.xml
`;

await writeFile(resolve(__dirname, '../dist/robots.txt'), txt, 'utf8');
console.log('✅ robots.txt generated at dist/robots.txt');
