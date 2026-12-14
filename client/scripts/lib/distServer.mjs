// Serves dist/ the way public/.htaccess has Apache serve it. Used by `npm run preview` (scripts/serve-build.mjs) and by the
// build's page photos (scripts/screenshot-pages.mjs). It is a copy of those
// rules, not Apache: change one, change both.
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLIENT_ONLY_ROUTE_PREFIXES } from '../../src/utils/constants/routes.js';

export const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'dist');

const TYPES = {
  '.html': 'text/html; charset=UTF-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=UTF-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
  '.woff': 'font/woff', '.mp4': 'video/mp4', '.webm': 'video/webm', '.webmanifest': 'application/manifest+json',
};

const isClientOnly = (pathname) =>
  CLIENT_ONLY_ROUTE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

const isFile = async (p) => (await stat(p).catch(() => null))?.isFile() ?? false;

function send(res, file, status = 200) {
  res.writeHead(status, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
}

function redirect(res, location) {
  res.writeHead(301, { location });
  res.end();
}

// An http.Server for root (dist/ by default), not yet listening
export function createDistServer(root = DIST) {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    const target = path.join(root, pathname);
    if (!target.startsWith(root)) return send(res, path.join(root, '404.html'), 404);

    if (pathname === '/') return send(res, path.join(root, 'index.html'));

    // One address per page: /index.html -> /, /about.html -> /about
    if (/\.html$/i.test(pathname)) {
      return redirect(res, (pathname.toLowerCase() === '/index.html' ? '/' : pathname.replace(/\.html$/i, '')) + url.search);
    }

    // A real file (assets, images, the .data React Router fetches)
    if (await isFile(target)) return send(res, target);

    // One address per page: /about/ -> /about, served from about.html
    const bare = pathname.replace(/\/+$/, '');
    if (await isFile(path.join(root, `${bare}.html`))) {
      return pathname.endsWith('/') ? redirect(res, bare + url.search) : send(res, path.join(root, `${bare}.html`));
    }

    if (isClientOnly(bare)) return send(res, path.join(root, 'app-shell.html'));
    return send(res, path.join(root, '404.html'), 404);
  });
}
