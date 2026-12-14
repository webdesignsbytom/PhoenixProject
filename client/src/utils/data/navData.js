import {
  HOME_PAGE_URL,
  CONTACT_PAGE_URL,
  GALLERY_PAGE_URL,
  ABOUT_PAGE_URL,
} from '../constants/routes.js';

export const NAV_LINKS = [
  { path: HOME_PAGE_URL, label: 'Home' },
  { path: ABOUT_PAGE_URL, label: 'About' },
  { path: GALLERY_PAGE_URL, label: 'Gallery' },
  { path: CONTACT_PAGE_URL, label: 'Contact' },
];

// The footer's Quick Links are the same four pages
export const FOOTER_LINKS = NAV_LINKS.map(({ path, label }) => ({ route: path, name: label }));
