#!/usr/bin/env node
// Adds ONE new ADMIN account to a database, live included, and changes
// nothing else: no wipe, no update, no delete. Safe to point at the live
// database (unlike prisma/seed.js, which empties every table).
//
// Takes the login from SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD (8-128
// characters) and SEED_ADMIN_NAME in server/.env, and the database from
// DATABASE_URL: in server/.env, or set in the terminal to reach the live
// database (the output then says the address came from the terminal).
//
//   npm run admin:add                 dry run: shows the database and what it would add
//   npm run admin:add -- --confirm    adds the account
//
// It refuses, changing nothing, when:
//   - the terminal has its own SEED_ADMIN_* values that differ from server/.env
//   - the database doesn't have the new tables yet (run `npx prisma migrate deploy` first)
//   - an account with that email already exists (it never resets or overwrites one)
//
// The new user and its password login are written together in one
// transaction, so either both are added or neither is. The password is
// hashed with better-auth's own hasher, so /login accepts it.

import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { describeDatabase, readAdminLogin, setByTerminal } from './adminLogin.mjs';

const confirm = process.argv.includes('--confirm');

const fail = (message) => {
  console.error(`❌ ${message}\n\nNothing was changed.`);
  process.exit(1);
};

// The login, from server/.env only
let login;
try {
  login = readAdminLogin();
} catch (err) {
  fail(err.message);
}
const { email, password, name } = login;

// Which database (host and name only: never the user or password)
const target = describeDatabase(process.env.DATABASE_URL);
if (!target) fail('DATABASE_URL is missing or not a URL.');
const targetSource = setByTerminal('DATABASE_URL') ? 'set in this terminal, NOT server/.env' : 'from server/.env';

const { auth } = await import('../src/auth.js');
const { prisma } = await import('../src/prisma.js');

try {
  console.log(`Database: ${target} (${targetSource})`);

  // 1) The new tables must already exist (this script never creates or alters tables)
  const [tables] = await prisma.$queryRaw`
    SELECT to_regclass('public."user"') IS NOT NULL AS "hasUser",
           to_regclass('public."account"') IS NOT NULL AS "hasAccount"`;
  if (!tables?.hasUser || !tables?.hasAccount) {
    fail('This database has no "user"/"account" tables yet. Add them first with:\n\n  npx prisma migrate deploy');
  }

  // 2) Never touch an existing account
  const existing = await prisma.user.findFirst({
    where: { email: { equals: email, mode: 'insensitive' } },
    select: { id: true, role: true },
  });
  if (existing) {
    fail(`An account with ${email} already exists (role ${existing.role}). This script only adds new accounts.`);
  }

  const admins = await prisma.user.count({ where: { role: 'ADMIN' } });
  console.log(`Existing accounts: ${await prisma.user.count()} (${admins} ADMIN)`);
  console.log(`Would add: ${email} ("${name}") as ADMIN, email marked verified, with a password login.`);

  if (!confirm) {
    console.log('\nDry run: nothing was written. If the above is right, add it with:\n');
    console.log('  npm run admin:add -- --confirm');
    process.exit(0);
  }

  // 3) better-auth's own hash, checked before anything is written
  const ctx = await auth.$context;
  const hash = await ctx.password.hash(password);
  if (!(await ctx.password.verify({ hash, password }))) fail('Password hashing check failed.');

  // 4) Insert only: the user and its credential login, together
  const userId = randomUUID();
  await prisma.$transaction([
    prisma.user.create({
      data: { id: userId, name, email, emailVerified: true, role: 'ADMIN' },
    }),
    prisma.account.create({
      data: { id: randomUUID(), accountId: userId, providerId: 'credential', userId, password: hash },
    }),
  ]);

  console.log(`✅ Added ADMIN ${email} (id: ${userId}). Sign in at /login with SEED_ADMIN_PASSWORD.`);
} catch (err) {
  // A unique-email clash raised by the database itself (e.g. two runs at once)
  if (err?.code === 'P2002') fail(`An account with ${email} already exists.`);
  console.error('❌ Failed:', err?.message || err);
  console.error('   The transaction was rolled back: nothing was added.');
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
