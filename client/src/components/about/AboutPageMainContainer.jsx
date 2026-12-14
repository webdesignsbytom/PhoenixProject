import React from 'react';
import { Link } from 'react-router';
// Constants
import { CONTACT_PAGE_URL, GALLERY_PAGE_URL } from '@/utils/constants/routes';
// Components
import SectionOne from './SectionOne';
import SectionTwo from './SectionTwo';
import ResponsiveImage from '@/components/common/ResponsiveImage';

function AboutPageMainContainer() {
  return (
    <main
      id='main-content'
      tabIndex={-1}
      role='main'
      className='grid w-full px-6 md:px-12 lg:px-24 py-8'
    >
      {/* 1 */}
      <SectionOne />

      {/* Image */}
      <div className='container mx-auto px-8'>
        <section className='grid h-fit lg:hidden relative -ml-4 lg:ml-0'>
          <figure className='z-10'>
            <ResponsiveImage
              folder='people'
              name='phoenix-headdress-blue-and-futuristic-main'
              alt='The artist working joyfully in the studio on a headdress'
              width={1200}
              height={1600}
              sizes='100vw'
              className='w-full lg:max-w-[20vw]'
              imgClassName='h-full! object-contain object-center'
            />
            <figcaption className='sr-only'>
              The artist smiling while working on a custom feather headdress.
            </figcaption>
          </figure>
          <div className='absolute border-4 border-blue-600 border-solid -top-4 -right-4 lg:-top-10 lg:-right-10 h-full w-full' />
        </section>
      </div>

      {/* 2 */}
      <SectionTwo />

      {/* CTA */}
      <section className='grid h-fit pt-12'>
        <div className='grid gap-y-2 lg:grid-cols-2 gap-x-4 px-8 lg:max-w-3xl lg:mx-auto'>
          <Link
            to={GALLERY_PAGE_URL}
            aria-label='See more in the Phoenix Headdress gallery'
            title='See more in the Phoenix Headdress gallery'
            className='bg-colour1 border-4 text-center border-solid border-colour2 hover:bg-colour5 px-2 lg:px-12 py-2 shadow-md active:scale-95'
          >
            See More
          </Link>

          <Link
            to={CONTACT_PAGE_URL}
            aria-label='Commission piece: a custom Phoenix Headdress made for you'
            title='Commission piece: a custom Phoenix Headdress made for you'
            className='bg-colour1 border-4 text-center border-solid border-colour2 hover:bg-colour5 px-2 lg:px-12 py-2 shadow-md active:scale-95'
          >
            Commission Piece
          </Link>
        </div>
      </section>
    </main>
  );
}

export default AboutPageMainContainer;
