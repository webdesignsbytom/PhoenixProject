// Structured data builders: the business, the site and each page, from constants.js and helmetData only
import {
  AddressLine1,
  AddressLine2,
  AddressLine3,
  AddressLine4,
  BUSINESS_AREA_SERVED,
  BRAND_LOGO,
  BUSINESS_GEO,
  BUSINESS_LANGUAGES,
  BUSINESS_MAP_URL,
  BUSINESS_OPENING_HOURS,
  BUSINESS_PRICE_RANGE,
  BUSINESS_SCHEMA_TYPE,
  BUSINESS_SERVICE_TYPES,
  CompanyEmailAddress,
  CompanyName,
  CompanyPhoneE164,
  FULL_BUSINESS_URL,
  LocationCountryCode,
  OG_DEFAULT,
  ORG_ID,
  PostalCode,
  SITE_LANGUAGE,
  WEBSITE_ID,
} from '@/utils/constants/constants';
import { HOME_PAGE_URL } from '@/utils/constants/routes';
import { SOCIAL_URLS } from '@/utils/constants/links';
import { helmetData } from '@/utils/data/helmetData';
import { metaTitle } from '@/utils/seo/metaText';
import getCanonical from '@/utils/seo/getCanonical';

const CONTEXT = 'https://schema.org';

// Drops empty facts, so no node claims a blank value
const compact = (node) =>
  Object.fromEntries(
    Object.entries(node).filter(
      ([, value]) => value !== undefined && value !== null && value !== '' && !(Array.isArray(value) && !value.length),
    ),
  );

const websiteRef = { '@type': 'WebSite', '@id': WEBSITE_ID, url: FULL_BUSINESS_URL, name: CompanyName };

// How every node names the business: one @id and one @type everywhere
export const businessRef = {
  '@type': BUSINESS_SCHEMA_TYPE,
  '@id': ORG_ID,
  name: CompanyName,
  url: FULL_BUSINESS_URL,
  logo: BRAND_LOGO,
};

// No address lines set: no address at all (not a country-only PostalAddress).
// Sites that don't give out an address for safety leave them all empty.
const hasAddress = [AddressLine1, AddressLine2, AddressLine3, AddressLine4, PostalCode].some(Boolean);
const businessAddress = hasAddress
  ? compact({
      '@type': 'PostalAddress',
      streetAddress: [AddressLine1, AddressLine2].filter(Boolean).join(', '),
      addressLocality: AddressLine3,
      addressRegion: AddressLine4,
      postalCode: PostalCode,
      addressCountry: LocationCountryCode,
    })
  : undefined;

const geo =
  BUSINESS_GEO?.lat != null && BUSINESS_GEO?.lng != null
    ? { '@type': 'GeoCoordinates', latitude: BUSINESS_GEO.lat, longitude: BUSINESS_GEO.lng }
    : undefined;

// The full description of the business, on the home page only
export const businessEntity = compact({
  '@context': CONTEXT,
  ...businessRef,
  description: helmetData[HOME_PAGE_URL].desc,
  image: OG_DEFAULT,
  telephone: CompanyPhoneE164,
  email: CompanyEmailAddress,
  address: businessAddress,
  geo,
  hasMap: BUSINESS_MAP_URL,
  openingHours: BUSINESS_OPENING_HOURS,
  priceRange: BUSINESS_PRICE_RANGE,
  areaServed: BUSINESS_AREA_SERVED,
  contactPoint: compact({
    '@type': 'ContactPoint',
    contactType: 'customer service',
    telephone: CompanyPhoneE164,
    email: CompanyEmailAddress,
    areaServed: BUSINESS_AREA_SERVED,
    availableLanguage: BUSINESS_LANGUAGES,
  }),
  // The services the home page lists
  makesOffer: BUSINESS_SERVICE_TYPES.map((name) => ({
    '@type': 'Offer',
    itemOffered: { '@type': 'Service', name },
  })),
  sameAs: SOCIAL_URLS,
});

export const websiteEntity = {
  '@context': CONTEXT,
  ...websiteRef,
  inLanguage: SITE_LANGUAGE,
  publisher: businessRef,
};

// A page node, named and described from the same helmetData entry as the page's head
export const pageSchema = (route, { type = 'WebPage', ...extra } = {}) => {
  const page = helmetData[route];
  return compact({
    '@context': CONTEXT,
    '@type': type,
    url: getCanonical(route),
    name: page.title || metaTitle(page.pageName, CompanyName),
    description: page.desc,
    inLanguage: SITE_LANGUAGE,
    isPartOf: websiteRef,
    ...extra,
  });
};
