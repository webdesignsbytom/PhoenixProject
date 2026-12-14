import React from 'react';
// Components
import AboutTheArtist from './AboutTheArtist';
import ResponsiveImage from '@/components/common/ResponsiveImage';
// Data
import { headdressImagesArray } from '@/utils/data/displayData';

function HomePageMainContainer() {
  return (
    <main
      id='main-content'
      tabIndex={-1}
      role='main'
      className='grid w-full h-full gap-y-16'
    >
      {/* Headdress Image Gallery */}
      <section
        aria-labelledby='headdress-gallery-title'
        className='grid w-full'
      >
        <div className='grid w-full px-8 md:max-w-[85vw] mx-auto'>
          <h2
            id='headdress-gallery-title'
            className='text-2xl font-semibold mb-6 text-center uppercase'
          >
            Featured Headdress Collection
          </h2>
          <ul className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6'>
            {headdressImagesArray.map(({ name, folder, image }, index) => (
              <li
                key={image}
                className='aspect-[3/4] w-full overflow-hidden'
              >
                <figure className='relative w-full h-full group'>
                  <ResponsiveImage
                    folder={folder}
                    name={image}
                    alt={name}
                    // The first headdress is the page's largest paint on a phone
                    priority={index === 0}
                    sizes='(min-width: 1024px) 21vw, (min-width: 768px) 27vw, (min-width: 640px) 42vw, 90vw'
                    className='absolute inset-0 w-full h-full [&>picture]:block [&>picture]:h-full'
                    imgClassName='h-full! object-cover transition-transform duration-500 ease-in-out group-hover:scale-110 group-focus:scale-110'
                  />
                  <figcaption className='absolute bottom-0 w-full bg-black/50 text-white text-sm py-1 text-center opacity-0 group-hover:opacity-100 transition-opacity duration-300'>
                    {name}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* About */}
      <AboutTheArtist />
    </main>
  );
}

export default HomePageMainContainer;
