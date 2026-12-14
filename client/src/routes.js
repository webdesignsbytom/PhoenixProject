// Every page on the site. Replaces the <Routes> list in the old App.jsx:
// React Router splits each page into its own file and loads it ahead of time itself.
//
// Read by React Router at build time through a bare loader, so this file and
// the constants it imports use relative paths only, never the `@` alias.
import { index, layout, route } from '@react-router/dev/routes';
import {
  ABOUT_PAGE_URL,
  ADMIN_CONTACT_FORM_PAGE_URL,
  ADMIN_PAGE_URL,
  CONTACT_PAGE_URL,
  GALLERY_PAGE_URL,
  LEGAL_AGREEMENTS_PAGE_URL,
  LOGIN_PAGE_URL,
} from './utils/constants/routes.js';

export default [
  // Public, pre-rendered (scripts/lib/prerenderRoutes.mjs)
  index('./pages/home/HomePage.jsx'),
  route(ABOUT_PAGE_URL, './pages/about/AboutPage.jsx'),
  route(GALLERY_PAGE_URL, './pages/gallery/GalleryPage.jsx'),
  route(CONTACT_PAGE_URL, './pages/contact/ContactPage.jsx'),
  route(LEGAL_AGREEMENTS_PAGE_URL, './pages/policies/TermAndPoliciesPage.jsx'),

  // Drawn in the browser only, from the app shell
  route(LOGIN_PAGE_URL, './users/login/LoginPage.jsx'),
  layout('./utils/user/guards/AdminOnly.jsx', [
    route(ADMIN_PAGE_URL, './pages/admin/AdminIndexPage.jsx'), // sends /admin on to the contact forms
    route(ADMIN_CONTACT_FORM_PAGE_URL, './pages/contact/admin/ContactFormAdminPage.jsx'), // the owner's contact forms
  ]),

  // Anything else. Pre-rendered once as /404 and served as 404.html.
  route('*', './pages/error/Error404.jsx'),
];
