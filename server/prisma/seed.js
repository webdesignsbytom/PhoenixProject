// Env
import 'dotenv/config';
// Database
import { prisma } from '../src/prisma.js';
// Seed steps
import { assertNotProduction, wipeDatabase } from './seed/utils.js';
import { seedUsers } from './seed/users.js';
import { readAdminLogin, refuseTerminalValues } from '../scripts/adminLogin.mjs';

// Development databases only: this wipes every table. Never run it against
// the live database (IS_PRODUCTION_DATABASE=true makes it refuse).
async function seed() {
  assertNotProduction();

  // Checked before the wipe: the database and the login must be the ones in
  // server/.env, not values left set in this terminal
  refuseTerminalValues(['DATABASE_URL', 'IS_PRODUCTION_DATABASE']);
  const login = readAdminLogin();

  console.log('🌱 Seeding (via better-auth sign-up + direct prisma role update)');

  await wipeDatabase();
  console.log('🧹 Database wiped');

  await seedUsers(login);

  console.log('🌱 Seeding complete');
}

seed()
  .catch((err) => {
    console.error('❌ Seeding failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
