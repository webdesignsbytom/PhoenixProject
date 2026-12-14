// Company data
export const CompanyName = 'Phoenix Headdress';
export const CompanyShortName = 'Phoenix'; // app name under a home-screen icon
export const CompanyPhoneE164 = '+447846286385'; // 07846 286385 with country code, for structured data
export const CompanyEmailAddress = 'phoenix@phoenixheaddress.com';
export const LocationCountryCode = 'GB'; // ISO 3166 code
export const SITE_LANGUAGE = 'en-GB'; // <html lang>, og:locale, structured data

// Browser bar and installed-app colour (the old index.html's theme-color)
export const THEME_COLOUR = '#000000';

// Address: left empty on purpose, so no address goes into structured data
export const AddressLine1 = '';
export const AddressLine2 = '';
export const AddressLine3 = '';
export const AddressLine4 = '';
export const PostalCode = '';

// URL (one host everywhere; the other one 301s to it)
export const FULL_BUSINESS_URL = 'https://www.phoenixheaddress.com';

// Over-18 check: not an adult site. Both stay because the template's launch
// checklist and review tools look for them.
/** @public */
export const AGE_GATE = false;
/** @public */
export const AGE_GATE_KEY = 'ageConfirmed';

// Business / SEO facts
export const BUSINESS_SCHEMA_TYPE = 'Organization';
export const BUSINESS_OPENING_HOURS = '';
export const BUSINESS_PRICE_RANGE = '';
export const BUSINESS_AREA_SERVED = 'GB'; // ISO country code
export const BUSINESS_LANGUAGES = ['English'];
// What the site offers (structured data describes it)
export const BUSINESS_SERVICE_TYPES = ['Custom Headdress Commissions'];

// JSON-LD entity IDs
export const ORG_ID = `${FULL_BUSINESS_URL}/#org`;
export const WEBSITE_ID = `${FULL_BUSINESS_URL}/#website`;

// Map & geo
export const BUSINESS_MAP_URL = null;
export const BUSINESS_GEO = {
  lat: null,
  lng: null,
};

// Share images: the build photographs every pre-rendered page (scripts/screenshot-pages.mjs)
// and each page shares its own photo, dist/pages/<page>.jpg (home.jpg for /).
export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };
export const pageShotPath = (route) => `/pages/${route === '/' ? 'home' : route.replace(/^\/+|\/+$/g, '')}.jpg`;
// The home page's photo, copied here by the build: the share image for pages without their own
export const OG_DEFAULT_PATH = '/brand/og-default.jpg';
export const OG_DEFAULT = `${FULL_BUSINESS_URL}${OG_DEFAULT_PATH}`;
// The client's logo (client/public/brand/logo.png): structured data, and the server's emails
export const BRAND_LOGO = `${FULL_BUSINESS_URL}/brand/logo.png`;

// API
export const API_TIMEOUT = 20000;
