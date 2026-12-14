import { prerenderRoutes } from './scripts/lib/prerenderRoutes.mjs';

export default {
  appDirectory: 'src',
  buildDirectory: 'dist',
  // No server: every public page is written out as HTML at build time
  // (scripts/lib/prerenderRoutes.mjs). The pages only signed-in people use
  // (account, admin, email links) are drawn in the browser from the app shell.
  ssr: false,
  prerender: prerenderRoutes,
};
