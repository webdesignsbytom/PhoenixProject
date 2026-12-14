// Pages
export const HOME_PAGE_URL = '/';
export const ABOUT_PAGE_URL = '/about';
export const GALLERY_PAGE_URL = '/gallery';
export const CONTACT_PAGE_URL = '/contact';

// Terms and Conditions
export const LEGAL_AGREEMENTS_PAGE_URL = '/user-agreements';

// Error
export const ERROR_404_PAGE_URL = '*';

// User pages (browser only)
export const LOGIN_PAGE_URL = '/login';

// Admin pages (browser only)
export const ADMIN_PAGE_URL = '/admin';
export const ADMIN_CONTACT_FORM_PAGE_URL = `${ADMIN_PAGE_URL}/contact-forms`;

// For site map
export const PUBLIC_STATIC_ROUTES = [
  HOME_PAGE_URL,
  ABOUT_PAGE_URL,
  GALLERY_PAGE_URL,
  CONTACT_PAGE_URL,
  LEGAL_AGREEMENTS_PAGE_URL,
];

// Public pages kept out of search: pre-rendered and linked like any other, but
// `noindex, follow` and out of the sitemap
export const NOINDEX_PUBLIC_ROUTES = [];

// Pre-rendered under an address of its own: React Router only pre-renders
// pages that answer 200. scripts/finish-build.mjs moves it to dist/404.html.
export const NOT_FOUND_PATH = '/404';

// The fixed pages the build writes out (and photographs)
export const PRERENDERED_ROUTES = [...PUBLIC_STATIC_ROUTES, ...NOINDEX_PUBLIC_ROUTES, NOT_FOUND_PATH];

// Browser-only pages (login, admin). Hosts send these to the app shell; any
// other unknown URL gets the real 404
export const CLIENT_ONLY_ROUTE_PREFIXES = [ADMIN_PAGE_URL, LOGIN_PAGE_URL];

// Sitemap lastmod per page (YYYY-MM-DD); set only when the content really changes
export const ROUTE_SITEMAP_META = {};
