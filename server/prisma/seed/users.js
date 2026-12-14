// Database
import { prisma } from '../../src/prisma.js';
import { verifySeeded } from './utils.js';

// better-auth's sign-up endpoint is disabled on the running server (disableSignUp
// in src/auth.js). This flag, set only in the seed's own process and before
// auth.js is loaded, is what lets the seed create the one account.
process.env.ALLOW_SIGNUP = 'true';
const { auth } = await import('../../src/auth.js');

// One admin account (the owner's), for a development database. There is no
// public sign-up and nothing a plain USER could do, so ADMIN is the only role.
// The login comes from server/.env (read and checked by readAdminLogin in
// scripts/adminLogin.mjs before the wipe), never from this file.
export async function seedUsers(login) {
  const admin = { role: 'ADMIN', ...login };

  // The only way to get a password hash better-auth's login can verify
  try {
    await auth.api.signUpEmail({ body: { email: admin.email, password: admin.password, name: admin.name } });
  } catch (err) {
    throw new Error(`Sign-up failed for ${admin.email}: ${err.message}`);
  }

  // Sign-up always creates the schema default role (USER). The email is
  // marked confirmed because this project sends no account email, so an
  // unverified account could never be verified afterwards.
  const updated = await prisma.user.update({
    where: { email: admin.email },
    data: { role: admin.role, emailVerified: true },
  });

  await verifySeeded('ADMIN user', { count: () => prisma.user.count({ where: { role: 'ADMIN' } }) }, 1);

  console.log(`✅ Seeded ADMIN user: ${admin.email} (id: ${updated.id})`);
  return updated;
}
