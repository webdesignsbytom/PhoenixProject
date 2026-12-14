// Every page the build writes out as HTML: the public pages, the blog's posts,
// list pages and tag pages (from the API, best effort), and the not-found page.
// Read by react-router.config.js (prerender), src/routes.js and the sitemap.
//
// Plain Node with relative imports: React Router loads its config without the
// `@` alias or JSX. Lines marked `@feature <name>` belong to that feature.
import { NOT_FOUND_PATH, PRERENDERED_ROUTES } from '../../src/utils/constants/routes.js';

// The not-found page's address (src/utils/constants/routes.js), for finish-build
export { NOT_FOUND_PATH };


export async function prerenderRoutes() {
  return [
    ...PRERENDERED_ROUTES,
  ];
}
