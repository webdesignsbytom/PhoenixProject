// Shared by the seed (prisma/seed.js), `npm run admin:local` and
// `npm run admin:add`: reads the admin login from server/.env and refuses
// when the terminal has its own, different value.
//
// Why: dotenv never replaces a variable the terminal already has. A
// SEED_ADMIN_EMAIL or DATABASE_URL exported earlier in the same terminal
// (while working on another site, say) would silently win over server/.env,
// and the wrong person would become the admin, or the wrong database would be
// written to.

import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

const ADMIN_KEYS = ['SEED_ADMIN_EMAIL', 'SEED_ADMIN_PASSWORD', 'SEED_ADMIN_NAME'];

// The same file `import 'dotenv/config'` loads. Parsed only: process.env is not touched.
const ENV_FILE = process.env.DOTENV_CONFIG_PATH || path.resolve(process.cwd(), '.env');
let fileValues = null;
try {
  fileValues = dotenv.parse(fs.readFileSync(ENV_FILE));
} catch {
  // No file: the terminal is the only source, so there is nothing to clash with
}

// "host:port / database "name"", never the user or password
export function describeDatabase(url) {
  try {
    const u = new URL(url);
    return `${u.hostname}${u.port ? `:${u.port}` : ''} / database "${u.pathname.replace(/^\//, '') || '(default)'}"`;
  } catch {
    return null;
  }
}

// True when the terminal set this variable to something server/.env doesn't say
export function setByTerminal(name) {
  if (!fileValues) return process.env[name] !== undefined;
  return process.env[name] !== undefined && process.env[name] !== fileValues[name];
}

function show(name, value) {
  if (value === undefined) return 'not set';
  if (/PASSWORD|SECRET/.test(name)) return 'hidden';
  if (/DATABASE_URL/.test(name)) return describeDatabase(value) || 'not a URL';
  return `"${value}"`;
}

// Throws, naming each clash, when the terminal sets any of `names` differently from server/.env
export function refuseTerminalValues(names) {
  if (!fileValues) return; // no server/.env: nothing for the terminal to override
  const clashes = names.filter(setByTerminal);
  if (!clashes.length) return;

  throw new Error(
    [
      'This terminal has its own values for these, and they would be used instead of server/.env:',
      ...clashes.map(
        (n) => `   ${n}: ${show(n, process.env[n])} in this terminal, ${show(n, fileValues[n])} in server/.env`,
      ),
      '',
      'Clear them in this terminal (or open a new one), then run this again. In Git Bash:',
      '',
      `   unset ${clashes.join(' ')}`,
      '',
      'In PowerShell:',
      '',
      `   Remove-Item ${clashes.map((n) => `Env:${n}`).join(', ')}`,
    ].join('\n'),
  );
}

// The admin login: from server/.env only
export function readAdminLogin() {
  refuseTerminalValues(ADMIN_KEYS);

  const email = (process.env.SEED_ADMIN_EMAIL || '').toLowerCase().trim();
  const password = process.env.SEED_ADMIN_PASSWORD || '';
  const name = (process.env.SEED_ADMIN_NAME || 'Phoenix').trim();

  if (!email || !password) throw new Error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in server/.env.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error(`SEED_ADMIN_EMAIL "${email}" doesn't look like an email address.`);
  }
  if (password.length < 8 || password.length > 128) {
    throw new Error("SEED_ADMIN_PASSWORD needs 8 to 128 characters (better-auth's limits).");
  }

  return { email, password, name };
}
