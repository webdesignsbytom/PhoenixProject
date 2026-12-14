// Constants
import { CompanyName } from '../constants/constants.js';
import {
  HOME_PAGE_URL,
  ABOUT_PAGE_URL,
  GALLERY_PAGE_URL,
  CONTACT_PAGE_URL,
  LOGIN_PAGE_URL,
  ADMIN_CONTACT_FORM_PAGE_URL,
  LEGAL_AGREEMENTS_PAGE_URL,
  ERROR_404_PAGE_URL,
} from '../constants/routes.js';

// Titles keep the old site's "Page - Brand" form (metaTitle in utils/seo/metaText.js).
// The home page's own title is the old index.html's.
export const helmetData = {
  // Main public pages
  [HOME_PAGE_URL]: {
    pageName: 'Home',
    title: `${CompanyName} | Custom Fantasy Headpieces`,
    desc: `${CompanyName}: Bespoke, hand-crafted headdresses that blend fantasy, nature, and individuality into bold, wearable works of art.`,
    indexing: 'index,follow',
  },

  [ABOUT_PAGE_URL]: {
    pageName: 'About the Artist',
    desc: `Discover the creative force behind ${CompanyName}'s signature headdresses. Learn about the artist’s journey, philosophy, and inspiration.`,
    indexing: 'index,follow',
  },

  [GALLERY_PAGE_URL]: {
    pageName: 'Headdress Gallery',
    desc: `Explore the unique hand-crafted Phoenix Headdress Collection by ${CompanyName}. Bold fantasy, vibrant colors, and wearable art in every piece.`,
    indexing: 'index,follow',
  },

  [CONTACT_PAGE_URL]: {
    pageName: 'Contact',
    desc: `Get in touch with ${CompanyName} to commission a one-of-a-kind headdress. Share your ideas through the contact form or email the artist directly.`,
    indexing: 'index,follow',
  },

  // Legal
  [LEGAL_AGREEMENTS_PAGE_URL]: {
    pageName: 'Terms and Policies',
    desc: `Read the terms of service, privacy policy and compliance information for ${CompanyName}, with agreements, policies and legal details on one page.`,
    indexing: 'index,follow',
  },

  // Browser-only pages
  [LOGIN_PAGE_URL]: {
    pageName: 'Login',
    desc: `Sign in to the ${CompanyName} admin area.`,
    indexing: 'noindex,nofollow',
  },

  [ADMIN_CONTACT_FORM_PAGE_URL]: {
    pageName: 'Contact Form Admin',
    indexing: 'noindex,nofollow',
  },

  // System
  [ERROR_404_PAGE_URL]: {
    pageName: 'Error',
    desc: 'The requested page could not be found. Visit our homepage to find what you’re looking for.',
    indexing: 'noindex,nofollow',
  },
};
