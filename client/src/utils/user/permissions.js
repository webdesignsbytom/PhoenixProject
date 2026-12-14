export const ROLES = {
  ADMIN: 'ADMIN',
  DEVELOPER: 'DEVELOPER',
  USER: 'USER',
};

// Role check, whatever the letter case: the live database holds the owner's role
// as the old seed wrote it ('admin')
export const hasRole = (user, ...roles) => {
  if (!user || !user.role) return false;
  return roles.includes(String(user.role).trim().toUpperCase());
};
