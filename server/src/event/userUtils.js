import { createAppEvent, levelFromStatusCode } from './events.js';

const DOMAIN = 'users';

const normalizeUser = (user) => {
  if (user && typeof user === 'object') {
    return {
      id: user.id ?? null,
      email: user.email ?? 'anonymous',
      role: user.role ?? 'USER',
    };
  }
  return { id: null, email: 'anonymous', role: 'USER' };
};

const mk = (action, actor, statusCode = 200) => {
  const u = normalizeUser(actor);

  return createAppEvent({
    level: levelFromStatusCode(statusCode),
    domain: DOMAIN,
    action,
    message: action,
    statusCode,
    actorId: u.id,
  });
};

export const createUserGetLoggedInSuccessEvent = async ({ user }) => {
  await mk('Get Logged In Success', user, 200);
};
