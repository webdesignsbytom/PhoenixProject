import { prisma } from '../prisma.js';

// Sign-in, sessions and password hashing are all handled by better-auth
// (src/auth.js) against its own Account/Session/Verification tables. This
// file only reads the User row, which is where `role` lives.

// Used by the auth middleware on every protected request: returns the full
// row because the middleware needs `role` to authorize.
export const findUserByIdForAuth = (userId) =>
  prisma.user.findUnique({
    where: { id: userId },
  });

// Used by /user/get-logged-in-user: explicit select so nothing sensitive
// can leak into the response by accident if the model gains fields later.
export const findUserById = (userId) =>
  prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      emailVerified: true,
      image: true,
      createdAt: true,
      updatedAt: true,
    },
  });
