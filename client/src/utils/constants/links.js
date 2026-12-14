// Social media: Instagram is the site's only profile
export const INSTAGRAM_URL = 'https://www.instagram.com/phoenixheaddress?utm_source=qr';

// Structured data sameAs: real profile URLs only (bare homepages are left out)
const isProfileUrl = (url) => /^https?:\/\/[^/]+\/[^/?#]/.test(url);
export const SOCIAL_URLS = [INSTAGRAM_URL].filter(isProfileUrl);
