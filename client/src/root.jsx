// The document every page is drawn into, and everything that wraps every page.
// Replaces index.html, index.js and the site-wide half of the old App.js.
//
// It is rendered in Node at build time as well as in the browser, so nothing
// here may touch window, document or localStorage while it draws. Effects are
// fine: they only ever run in the browser.
import React from 'react';
import { Links, Meta, Outlet, Scripts, isRouteErrorResponse } from 'react-router';
// Context
import { AuthProvider } from './auth/AuthProvider.jsx';
// Components
import LoadingScreen from './components/utils/LoadingScreen';
// Hooks
import useScrollToTopOnRouteChange from './utils/functions/scrollToTop';
import useFocusMainOnRouteChange from './hooks/FocusMainOnRouteChange';
// Constants
import { SITE_LANGUAGE, THEME_COLOUR } from './utils/constants/constants';
// Fonts preloaded for the first paint (400 body, 700 h1)
import poppinsRegular from './assets/fonts/Poppins/Poppins-Regular.woff2?url';
import poppinsBold from './assets/fonts/Poppins/Poppins-Bold.woff2?url';
// Styles
import './styles/main.css';

// The site-wide providers, one per line
function Providers({ children }) {
  let app = children;
  app = <AuthProvider>{app}</AuthProvider>;
  return app;
}

export function Layout({ children }) {
  return (
    <html lang={SITE_LANGUAGE}>
      <head>
        <meta charSet='UTF-8' />
        <meta name='viewport' content='width=device-width, initial-scale=1' />
        <meta name='theme-color' content={THEME_COLOUR} />

        <link rel='icon' href='/favicon/favicon.ico' />
        <link rel='apple-touch-icon' href='/favicon/apple-touch-icon.png' />
        <link rel='manifest' href='/manifest.json' />

        <link rel='preload' href={poppinsRegular} as='font' type='font/woff2' crossOrigin='' />
        <link rel='preload' href={poppinsBold} as='font' type='font/woff2' crossOrigin='' />

        {/* Each page's own title, description, canonical, robots and social
            tags come from its HelmetItem, which React places in here. There
            are no fallback tags for them to clash with. */}
        <Meta />
        <Links />
      </head>
      <body>
        {/* Around every page, the loading screen and the error page alike */}
        <Providers>{children}</Providers>
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  useScrollToTopOnRouteChange();
  useFocusMainOnRouteChange();

  return <Outlet />;
}

// What the app shell (dist/app-shell.html) shows for login and admin pages until the page itself has loaded. Kept out of search: the shell
// is the same for every address it serves.
export function HydrateFallback() {
  return (
    <>
      <meta name='robots' content='noindex,nofollow' />
      <LoadingScreen />
    </>
  );
}

export function ErrorBoundary({ error }) {
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : 'Something went wrong loading this page.';

  return (
    <main id='main-content' role='main' className='grid min-h-screen place-items-center p-8 text-center'>
      <div className='grid gap-4'>
        <h1 className='text-2xl font-semibold'>{message}</h1>
        <a href='/' className='underline underline-offset-4'>
          Back to the home page
        </a>
      </div>
    </main>
  );
}
