// Database
import { prisma } from '../../src/prisma.js';

// Refuse to seed a production database
export function assertNotProduction() {
  if (process.env.IS_PRODUCTION_DATABASE === 'true') {
    throw new Error(
      'Refusing to seed: IS_PRODUCTION_DATABASE=true is set in the current ' +
        'environment. This script wipes every table — it must never run ' +
        'against a production database. If this is genuinely not production, ' +
        'remove/unset IS_PRODUCTION_DATABASE before running the seed again.'
    );
  }
}

export async function wipeDatabase() {
  await prisma.$transaction([
    // App tables
    prisma.appEvent.deleteMany(),
    prisma.contactForm.deleteMany(),

    // better-auth tables
    prisma.session.deleteMany(),
    prisma.account.deleteMany(),
    prisma.verification.deleteMany(),
    prisma.user.deleteMany(),
  ]);
}

// Confirm seeded row count
export async function verifySeeded(label, model, expectedCount) {
  const actualCount = await model.count();
  if (actualCount !== expectedCount) {
    throw new Error(
      `Seed verification failed for ${label}: expected ${expectedCount} row(s), found ${actualCount} in the database`
    );
  }
  console.log(`✅ Verified ${label}: ${actualCount} row(s) in database`);
}
