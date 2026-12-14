import React from 'react';
// Constants
import { ABOUT_PAGE_URL } from '@/utils/constants/routes';
// Data
import { helmetData } from '@/utils/data/helmetData';
import {
  aboutPageAdditionalMeta,
  aboutPageStructuredData,
} from '@/utils/data/metaData';
// Components
import Navbar from '@/components/nav/Navbar';
import { HelmetItem } from '@/components/utils/HelmetItem';
import AboutPageMainContainer from '@/components/about/AboutPageMainContainer';
import FooterComponent from '@/components/footer/FooterComponent';

function AboutPage() {
  const pageHelmet = helmetData[ABOUT_PAGE_URL];

  return (
    <>
      <HelmetItem
        PageName={pageHelmet.pageName}
        desc={pageHelmet.desc}
        indexing={pageHelmet.indexing}
        additionalMeta={aboutPageAdditionalMeta}
        structuredData={aboutPageStructuredData}
        canonicalPath={ABOUT_PAGE_URL}
      />

      {/* Page Layout */}
      <div className='grid min-h-screen bg-colour1 text-colour2 dark:bg-colour2 dark:text-colour1 font-poppins'>
        <div className='grid grid-rows-reg'>
          {/* Navigation */}
          <Navbar />

          {/* Page Header */}
          <header className='grid relative w-full items-center justify-center text-center px-4 pt-12'>
            <div className='grid gap-y-8 py-16 md:py-24 lg:py-36'>
              <div className='grid h-fit gap-y-2'>
                <h1 className='text-2xl md:text-6xl font-bold uppercase'>
                  About the Artist
                </h1>
                <p className='text-sm md:text-lg tracking-wide'>
                  Vision | Craft | Expression
                </p>
              </div>
            </div>
          </header>
        </div>

        {/* Main About Page Content */}
        <AboutPageMainContainer />

        {/* Footer */}
        <FooterComponent />
      </div>
    </>
  );
}

export default AboutPage;
