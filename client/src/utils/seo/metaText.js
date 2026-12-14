// Search result limits (Google/Bing/Yoast, see the SEO playbook)
export const MAX_TITLE = 60;
const MIN_DESCRIPTION = 120;
const MAX_DESCRIPTION = 156;

// Cut on a word boundary, never mid-word
const cutToWords = (text, max) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max + 1);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 0 ? cut.slice(0, lastSpace) : text.slice(0, max)).trim();
};

// "Page - Brand", or the page alone when the brand doesn't fit
export function metaTitle(pageName, brand) {
  const name = String(pageName || '').trim();
  if (!brand) return cutToWords(name, MAX_TITLE);

  const withBrand = `${name} - ${brand}`;
  if (withBrand.length <= MAX_TITLE) return withBrand;
  return cutToWords(name, MAX_TITLE);
}

// Problems with a description, empty when it's fine
export function descriptionProblems(text) {
  const value = String(text || '');
  const problems = [];
  if (value.length < MIN_DESCRIPTION) problems.push(`under ${MIN_DESCRIPTION} characters (${value.length})`);
  if (value.length > MAX_DESCRIPTION) problems.push(`over ${MAX_DESCRIPTION} characters (${value.length})`);
  if (/(\.\.\.|…)\s*$/.test(value)) problems.push('ends with an ellipsis');
  return problems;
}
