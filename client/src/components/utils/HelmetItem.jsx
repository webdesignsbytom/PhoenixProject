// Written as plain <title>, <meta> and <link> elements: React 19 moves them
// into <head> wherever they are rendered, both when the build pre-renders the
// page and in the browser. root.jsx has no fallback copies for them to clash
// with, so each page has exactly one of each.
import { useLocation } from 'react-router';
// Constants
import {
  CompanyName,
  FULL_BUSINESS_URL,
  OG_DEFAULT,
  SHARE_IMAGE_SIZE,
  SITE_LANGUAGE,
  pageShotPath,
} from '../../utils/constants/constants';
import { HOME_PAGE_URL, PRERENDERED_ROUTES } from '../../utils/constants/routes';
// SEO
import getCanonical from '../../utils/seo/getCanonical';
import { metaTitle } from '../../utils/seo/metaText';
import { serializeJsonLd } from '@/utils/seo/jsonLd';

// Default desc for pages without their own
const DEFAULT_DESC = `${CompanyName} provides professional web development, design, and digital solutions.`;

export const HelmetItem = ({
  PageName,
  title: fullTitle,
  desc = DEFAULT_DESC,
  canonicalPath = HOME_PAGE_URL,
  ogImage,
  photographed = false,
  additionalMeta = [],
  structuredData = null,
  indexing = 'index,follow',
}) => {
  // Full title wins (home); otherwise 'Page | Brand' within 60 characters
  const title = fullTitle || metaTitle(PageName, CompanyName);
  const url = getCanonical(canonicalPath);

  // Share image: this page's own photo, taken by the build of every page it
  // writes out. That's the fixed list, plus the blog pages the API gave it, which
  // say so with `photographed`. Browser-only pages share the home page's photo.
  const { pathname } = useLocation();
  const route = pathname.replace(/\/+$/, '') || '/';
  const hasPhoto = photographed || PRERENDERED_ROUTES.includes(route);
  const image = ogImage || (hasPhoto ? `${FULL_BUSINESS_URL}${pageShotPath(route)}` : OG_DEFAULT);

  const schemaArray = [structuredData].flat().filter(Boolean);

  // Skip default og/twitter keys already in additionalMeta
  const suppliedKeys = new Set(
    additionalMeta.map((m) => m.property || m.name)
  );

  const baseSocial = [
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: CompanyName },
    { property: 'og:locale', content: SITE_LANGUAGE.replace('-', '_') },
    { property: 'og:title', content: title },
    { property: 'og:description', content: desc || '' },
    { property: 'og:url', content: url },
    { property: 'og:image', content: image },
    ...(ogImage
      ? []
      : [
          { property: 'og:image:width', content: String(SHARE_IMAGE_SIZE.width) },
          { property: 'og:image:height', content: String(SHARE_IMAGE_SIZE.height) },
        ]),

    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: desc || '' },
    { name: 'twitter:image', content: image },
  ].filter((m) => !suppliedKeys.has(m.property || m.name));

  return (
    <>
      <title>{title}</title>

      <meta name='robots' content={indexing} />

      {desc && <meta name='description' content={desc} />}

      {indexing.startsWith('noindex') ? null : <link rel='canonical' href={url} />}

      {[...baseSocial, ...additionalMeta].map((meta, i) => (
        <meta key={i} {...meta} />
      ))}

      {schemaArray.map((data, i) => (
        <script key={i} type='application/ld+json'>
          {serializeJsonLd(data)}
        </script>
      ))}
    </>
  );
};