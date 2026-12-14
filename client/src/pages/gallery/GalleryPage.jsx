import React from 'react';
// Constants
import { GALLERY_PAGE_URL } from '@/utils/constants/routes';
// Data
import { helmetData } from '@/utils/data/helmetData';
import {
  galleryPageAdditionalMeta,
  galleryPageStructuredData,
} from '@/utils/data/metaData';
// Components
import Navbar from '@/components/nav/Navbar';
import { HelmetItem } from '@/components/utils/HelmetItem';
import GalleryPageMainContainer from '@/components/gallery/GalleryPageMainContainer';
import BackToTopButton from '@/components/utils/BackToTopButton';
import FloatingButtons from '@/components/utils/FloatingButtons';
import FooterComponent from '@/components/footer/FooterComponent';

function GalleryPage() {
  const pageHelmet = helmetData[GALLERY_PAGE_URL];

  return (
    <>
      <HelmetItem
        PageName={pageHelmet.pageName}
        desc={pageHelmet.desc}
        indexing={pageHelmet.indexing}
        additionalMeta={galleryPageAdditionalMeta}
        structuredData={galleryPageStructuredData}
        canonicalPath={GALLERY_PAGE_URL}
      />

      {/* Page Content */}
      <div className='grid min-h-screen bg-colour1 text-colour2 dark:bg-colour2 dark:text-colour1 font-poppins overflow-hidden invisible_scrollbar'>
        <div className='grid grid-rows-reg'>
          {/* Navigation */}
          <Navbar />
          <header className='grid relative w-full items-center justify-center text-center px-4 pt-12'>
            <div className='grid gap-y-8 py-16 md:py-24 lg:py-36'>
              <div className='grid h-fit gap-y-2'>
                <h1 className='text-2xl md:text-6xl font-bold uppercase'>
                  Gallery
                </h1>
                <p className='text-sm md:text-lg tracking-wide'>
                  Multifaceted Geometric Magnificence
                </p>
              </div>
            </div>
          </header>
        </div>

        {/* Main Gallery Content */}
        <GalleryPageMainContainer />

        <FooterComponent />

        <BackToTopButton />
        <FloatingButtons />
      </div>
    </>
  );
}

export default GalleryPage;
