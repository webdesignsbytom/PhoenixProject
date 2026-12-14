import React, { useEffect, useState } from 'react';
// Data
import { headdressGalleryGroupsArray } from '@/utils/data/galleryData';
// Components
import ResponsiveImage from '@/components/common/ResponsiveImage';

function GalleryPageMainContainer() {
  const [selectedImage, setSelectedImage] = useState(null);

  const closeModal = () => {
    setSelectedImage(null);
  };

  // Escape closes the full-screen picture
  useEffect(() => {
    if (!selectedImage) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedImage(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedImage]);

  return (
    <>
      <main
        id='main-content'
        tabIndex={-1}
        role='main'
        className='grid w-full gap-y-36 lg:gap-y-44 px-6 md:px-12 lg:px-24 pb-12 py-8'
      >
        {headdressGalleryGroupsArray.map(({ title, description, images }, groupIndex) => {
          const [mainImage, ...restImages] = images;
          // The first headdress's main photo is the page's largest paint. It is
          // on the page twice (desktop copy, phone copy): each is preloaded
          // only at the widths where it shows.
          const isFirst = groupIndex === 0;

          return (
            <section key={title} className='grid gap-y-8 container mx-auto'>
              {/* Title + Hero Section */}
              <div className='grid md:grid-cols-reg gap-y- gap-x-12 items-center'>
                {/* Main Image */}
                <div className='hidden lg:block lg:max-w-[25vw] w-full mx-auto'>
                  <ResponsiveImage
                    folder={mainImage.folder}
                    name={mainImage.image}
                    alt={mainImage.name}
                    width={mainImage.width}
                    height={mainImage.height}
                    sizes='25vw'
                    priority={isFirst}
                    priorityMedia='(min-width: 1024px)'
                    imgClassName='object-cover lg:max-h-[60vh]'
                  />
                </div>

                {/* Text Content */}
                <article className='grid gap-y-8'>
                  <h2 className='text-2xl lg:text-3xl font-bold uppercase'>
                    {title}
                  </h2>
                  <div className='lg:hidden lg:max-w-[25vw] w-full mx-auto'>
                    <ResponsiveImage
                      folder={mainImage.folder}
                      name={mainImage.image}
                      alt={mainImage.name}
                      width={mainImage.width}
                      height={mainImage.height}
                      sizes='100vw'
                      priority={isFirst}
                      priorityMedia='(max-width: 1023.98px)'
                      imgClassName='object-cover'
                    />
                  </div>
                  <p className='text-lg font-thin'>{description}</p>
                </article>
              </div>

              {/* Gallery Grid */}
              <ul className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 border-t-4 border-solid border-colour5 pt-6'>
                {restImages.map(({ name, folder, image }) => (
                  <li
                    key={image}
                    className='aspect-[3/4] w-full overflow-hidden cursor-pointer'
                  >
                    <button
                      type='button'
                      onClick={() => setSelectedImage({ folder, image, alt: name })}
                      aria-label={`Open ${name} full screen`}
                      className='block w-full h-full text-left'
                    >
                      <figure className='relative w-full h-full group'>
                        <ResponsiveImage
                          folder={folder}
                          name={image}
                          alt={name}
                          sizes='(min-width: 1024px) 21vw, (min-width: 768px) 27vw, (min-width: 640px) 42vw, 90vw'
                          className='absolute inset-0 w-full h-full [&>picture]:block [&>picture]:h-full'
                          imgClassName='h-full! object-cover transition-transform duration-500 ease-in-out group-hover:scale-110 group-focus:scale-110'
                        />
                        <figcaption className='absolute bottom-0 w-full bg-black/50 text-colour1 text-sm py-1 text-center opacity-0 group-hover:opacity-100 transition-opacity duration-300'>
                          Click to Open
                        </figcaption>
                      </figure>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </main>

      {/* Fullscreen Modal */}
      {selectedImage && (
        <div
          role='dialog'
          aria-modal='true'
          aria-label={selectedImage.alt}
          className='fixed inset-0 z-50 bg-black/90 flex items-center justify-center'
        >
          <div className='relative'>
            <button
              type='button'
              onClick={closeModal}
              className='absolute top-2 right-2 z-10 text-colour1 text-2xl font-bold bg-black/50 px-4 py-2 rounded-sm'
              aria-label='Close'
              autoFocus
            >
              &times;
            </button>
            <ResponsiveImage
              folder={selectedImage.folder}
              name={selectedImage.image}
              alt={selectedImage.alt}
              sizes='100vw'
              priority
              imgClassName='max-w-screen max-h-screen w-auto! h-auto! object-contain'
            />
          </div>
        </div>
      )}
    </>
  );
}

export default GalleryPageMainContainer;
