// Per-page structured data and extra head tags. Names, descriptions and business facts come from
// helmetData and constants.js; HelmetItem sets each page's og/twitter title, description and image.
// Constants
import { CompanyName } from '@/utils/constants/constants';
import {
  ABOUT_PAGE_URL,
  CONTACT_PAGE_URL,
  GALLERY_PAGE_URL,
  LEGAL_AGREEMENTS_PAGE_URL,
} from '@/utils/constants/routes';
// SEO
import {
  businessEntity,
  businessRef,
  pageSchema,
  websiteEntity,
} from '@/utils/seo/schema';

// *AdditionalMeta: extra head tags for one page, after HelmetItem's own. These carry the old
// site's share titles and descriptions word for word (old public/index.html and MetaData.jsx),
// without og:image (check-seo wants each page's own photo).

// Home
export const homePageStructuredData = businessEntity;
export const websiteStructuredData = websiteEntity;
export const homePageAdditionalMeta = [
  { property: 'og:title', content: 'Phoenix Headdress – Custom Wearable Art' },
  {
    property: 'og:description',
    content:
      'Commission one-of-a-kind feather headdresses crafted by Phoenix. Each piece is sculptural, empowering, and built with passion in the studio.',
  },
  { name: 'twitter:title', content: 'Phoenix Headdress – Custom Wearable Art' },
  {
    name: 'twitter:description',
    content:
      'Step into fantasy with handcrafted headdresses by Phoenix — elegant, bold, and made with joy.',
  },
];

// About
export const aboutPageStructuredData = pageSchema(ABOUT_PAGE_URL, { type: 'AboutPage', mainEntity: businessRef });
export const aboutPageAdditionalMeta = [{ name: 'author', content: CompanyName }];

// Gallery
export const galleryPageStructuredData = pageSchema(GALLERY_PAGE_URL, { type: 'CollectionPage', about: businessRef });
export const galleryPageAdditionalMeta = [{ name: 'author', content: CompanyName }];

// Contact
export const contactPageStructuredData = pageSchema(CONTACT_PAGE_URL, { type: 'ContactPage', mainEntity: businessRef });
export const contactPageAdditionalMeta = [
  { property: 'og:title', content: `Contact ${CompanyName}` },
  {
    property: 'og:description',
    content: `Reach out to ${CompanyName} for professional web and circuit design solutions. We're ready to discuss your projects and answer any questions.`,
  },
  { name: 'twitter:title', content: `Contact ${CompanyName}` },
  {
    name: 'twitter:description',
    content: `Contact ${CompanyName} for expert web and circuit design services. Let's discuss your needs and find the best solution.`,
  },
];

// Terms and policies
export const termsAndPoliciesStructuredData = pageSchema(LEGAL_AGREEMENTS_PAGE_URL, { publisher: businessRef });
export const termsAndPoliciesAdditionalMeta = [
  { property: 'og:title', content: `Terms and Policies - ${CompanyName}` },
  {
    property: 'og:description',
    content: `Understand the terms of service, privacy policies, and compliance guidelines of ${CompanyName}.`,
  },
  { name: 'twitter:title', content: `Terms and Policies - ${CompanyName}` },
  {
    name: 'twitter:description',
    content: `Learn more about our terms of service, privacy policies, and compliance at ${CompanyName}.`,
  },
];

// Error page (noindex pages carry no structured data)
export const errorPageStructuredData = null;
export const errorPageAdditionalMeta = [
  { property: 'og:title', content: 'Page Not Found - 404' },
  {
    property: 'og:description',
    content: `Oops! The page you’re looking for isn’t here. Visit ${CompanyName} to find what you need.`,
  },
  { name: 'twitter:title', content: 'Page Not Found - 404' },
  {
    name: 'twitter:description',
    content: `Oops! The page you’re looking for isn’t here. Visit ${CompanyName} to find what you need.`,
  },
];
