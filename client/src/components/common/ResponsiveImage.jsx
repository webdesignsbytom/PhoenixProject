import React, { useMemo } from 'react';
import AppImage from './AppImage';
import { getImageSets } from '@/lib/media/imageManifest';

// Responsive image from /src/assets/images/<folder>/<name>
//
// priority: the page's main image (its largest paint). It is preloaded and
// fetched at once, with high priority, instead of waiting for the layout.
// priorityMedia: with priority, for an image only shown at some screen widths
// (a phone-only or desktop-only copy). It is preloaded at those widths only and
// stays lazy, so the copy hidden at the other widths is never downloaded.
export default function ResponsiveImage({
  folder,
  name,
  ratio,
  width,
  height,
  alt,
  sizes,
  priority,
  priorityMedia,
  className,
  imgClassName,
  fallbackSrc,
}) {
  if (import.meta.env.DEV) {
    if (!folder) console.warn('[ResponsiveImage] Missing required "folder" prop.');
    if (!name) console.warn('[ResponsiveImage] Missing required "name" prop.');
  }

  const sets = useMemo(
    () =>
      folder && name
        ? getImageSets(name, { dir: `/src/assets/images/${folder}` })
        : {},
    [folder, name]
  );

  // Prefer AVIF → WebP → JPG for the <img src> (helps LCP)
  const defaultSrc =
    sets?.pick?.('avif', 1200) ||
    sets?.pick?.('webp', 1200) ||
    sets?.pick?.('jpg', 1200);

  const sources = [
    sets?.avifSet ? { type: 'image/avif', srcSet: sets.avifSet, sizes } : null,
    sets?.webpSet ? { type: 'image/webp', srcSet: sets.webpSet, sizes } : null,
  ].filter(Boolean);

  // Auto-preload when priority=true (AVIF first, else WebP)
  const preloadSet = sets?.avifSet || sets?.webpSet;
  const preloadType = sets?.avifSet
    ? 'image/avif'
    : sets?.webpSet
    ? 'image/webp'
    : undefined;
  const preloadSizes = sizes || '100vw';

  return (
    <>
      {priority && preloadSet && preloadType ? (
        // React 19 moves this into <head>
        <link
          rel="preload"
          as="image"
          imageSrcSet={preloadSet}
          imageSizes={preloadSizes}
          type={preloadType}
          fetchPriority="high"
          {...(priorityMedia ? { media: priorityMedia } : {})}
        />
      ) : null}

      <AppImage
        src={defaultSrc}
        alt={alt}
        ratio={ratio}
        width={width}
        height={height}
        sizes={sizes}
        srcSet={sets?.jpgSet}
        sources={sources}
        priority={priority && !priorityMedia}
        fetchPriority={priority && priorityMedia ? 'high' : undefined}
        className={className}
        imgClassName={imgClassName}
        fallbackSrc={fallbackSrc || sets?.pick?.('jpg', 800)}
      />
    </>
  );
}
