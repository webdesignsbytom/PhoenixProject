// Matches the client's src/utils/user/permissions.js ROLES constant.
// The live database stores role as a plain string (the old seed wrote 'admin'
// in lower case), so every check goes through normalizeRole().
export const ROLES = {
  USER: 'USER',
  ADMIN: 'ADMIN',
  DEVELOPER: 'DEVELOPER',
};
