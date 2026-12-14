import 'dotenv/config';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { prisma } from './prisma.js';
import { FRONTEND_ORIGINS } from './utils/config.js';
import { BETTER_AUTH_RATE_LIMIT } from './utils/constants/rateLimitConstants.js';

const isProd = process.env.NODE_ENV === 'production';

const BETTER_AUTH_URL = process.env.BETTER_AUTH_URL;

const cookieAttributes = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? 'none' : 'lax',
  path: '/',
};

// better-auth reads and writes the live database's user, session, account and
// verification tables (see prisma/schema.prisma). Its cookie settings are the
// old server's.
export const auth = betterAuth({
  baseURL: BETTER_AUTH_URL,
  trustedOrigins: FRONTEND_ORIGINS,
  database: prismaAdapter(prisma, { provider: 'postgresql' }),

  // better-auth rate limiter (off under test)
  rateLimit: {
    enabled: process.env.NODE_ENV !== 'test',
    window: BETTER_AUTH_RATE_LIMIT.windowSeconds,
    max: BETTER_AUTH_RATE_LIMIT.max,
  },

  // Password sign-in. No email is sent (no verification, no password reset),
  // as on the old server.
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,

    // The site has one account, the owner's, created by prisma/seed.js. The old
    // server left sign-up open, which let anyone create a (powerless, role USER)
    // account; the site never offered it. The seed sets ALLOW_SIGNUP=true in its
    // own process, before loading this file, so it can still call signUpEmail().
    disableSignUp: process.env.ALLOW_SIGNUP !== 'true',
  },

  advanced: {
    // __Secure- cookie names need the Secure flag, so production only
    useSecureCookies: isProd,

    // Cross-site frontend -> api cookies
    cookies: {
      session_token: { attributes: cookieAttributes },
      session_data: { attributes: cookieAttributes },
      dont_remember: { attributes: cookieAttributes },
    },
  },
});
