// Rate limit windows/caps
const MINUTES = 60 * 1000;

export const GLOBAL_RATE_LIMIT = {
  windowMs: 15 * MINUTES,
  max: 300, // requests per IP per window
};

// Strict limit (forms and email-sending routes)
export const STRICT_RATE_LIMIT = {
  windowMs: 15 * MINUTES,
  max: 5,
};

// better-auth limit (window in seconds, not ms)
export const BETTER_AUTH_RATE_LIMIT = {
  windowSeconds: 60,
  max: 100,
};
