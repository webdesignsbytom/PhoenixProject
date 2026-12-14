#!/usr/bin/env node
// Development only: an admin login on a local database WITHOUT wiping it.
// (The seed wipes every table, which would delete a restored copy of the
// live data, contact forms included.)
//
// Uses SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD and SEED_ADMIN_NAME from
// server/.env:
//   - a user with that email exists (e.g. in a restored live copy): sets its
//     password to SEED_ADMIN_PASSWORD and makes it ADMIN
//   - none: creates one, as ADMIN
// Nothing else is changed. Only the local copy: the live password stays.
//
// Refuses when IS_PRODUCTION_DATABASE=true, NODE_ENV=production, or
// DATABASE_URL isn't a database on this computer.
//
// Usage, from server/:  npm run admin:local

import 'dotenv/config';
import { readAdminLogin, refuseTerminalValues } from './adminLogin.mjs';

const fail = (message) => {
  console.error(`❌ ${message}`);
  process.exit(1);
};

// The login and the database must come from server/.env, not from values
// left set in this terminal
let login;
try {
  refuseTerminalValues(['DATABASE_URL']);
  login = readAdminLogin();
} catch (err) {
  fail(err.message);
}
const { email, password, name } = login;

if (process.env.IS_PRODUCTION_DATABASE === 'true') fail('IS_PRODUCTION_DATABASE=true in server/.env: refusing.');
if (process.env.NODE_ENV === 'production') fail('NODE_ENV=production in server/.env: refusing.');

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);
let dbHost = '';
try {
  dbHost = new URL(process.env.DATABASE_URL).hostname;
} catch {
  fail('DATABASE_URL in server/.env is missing or not a URL.');
}
if (!LOCAL_HOSTS.has(dbHost)) fail(`DATABASE_URL points at "${dbHost}", not this computer: refusing.`);

// Sign-up is closed on the running server. As in the seed, this flag (set in
// this process only, before auth.js loads) opens it for the create case.
process.env.ALLOW_SIGNUP = 'true';
const { auth } = await import('../src/auth.js');
const { prisma } = await import('../src/prisma.js');

try {
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    // better-auth's own hasher, so its login accepts the password
    const ctx = await auth.$context;
    const hash = await ctx.password.hash(password);
    const account = await ctx.internalAdapter.findCredentialAccount(existing.id);
    if (account) {
      await prisma.account.update({ where: { id: account.id }, data: { password: hash } });
    } else {
      await ctx.internalAdapter.createAccount({
        userId: existing.id,
        providerId: 'credential',
        accountId: existing.id,
        password: hash,
      });
    }
  } else {
    await auth.api.signUpEmail({ body: { email, password, name } });
  }

  // Sign-up creates a USER; this project sends no account email, so mark it verified
  await prisma.user.update({ where: { email }, data: { role: 'ADMIN', emailVerified: true } });

  console.log(
    `✅ ${existing ? 'Password reset' : 'Created'}: log in locally as ${email} with SEED_ADMIN_PASSWORD from server/.env`,
  );
} catch (err) {
  console.error('❌ Failed:', err?.message || err);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
