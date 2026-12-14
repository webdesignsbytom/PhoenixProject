import React from 'react';
// Components
import Navbar from '@/components/nav/Navbar';
import { HelmetItem } from '@/components/utils/HelmetItem';
import ResponsiveImage from '@/components/common/ResponsiveImage';
// Data
import { helmetData } from '@/utils/data/helmetData';
import {
  errorPageAdditionalMeta,
  errorPageStructuredData,
} from '@/utils/data/metaData';
// Constants
import { ERROR_404_PAGE_URL } from '@/utils/constants/routes';

function Error404() {
  const pageHelmet = helmetData[ERROR_404_PAGE_URL];

  return (
    <>
      <HelmetItem
        PageName={pageHelmet.pageName}
        desc={pageHelmet.desc}
        indexing={pageHelmet.indexing}
        additionalMeta={errorPageAdditionalMeta}
        structuredData={errorPageStructuredData}
        canonicalPath={ERROR_404_PAGE_URL}
      />

      {/* Page */}
      <div className='grid min-h-screen h-screen max-h-screen overflow-hidden w-full font-poppins'>
        <div className='grid grid-rows-reg h-full w-full overflow-hidden'>
          {/* Navigation */}
          <Navbar />

          {/* Main page content */}
          <main
            id='main-content'
            tabIndex={-1}
            role='main'
            className='relative grid w-full h-full overflow-hidden'
          >
            <section className='grid absolute w-full text-center h-full items-center justify-center z-10'>
              <section className='grid gap-2 px-2'>
                <article className='outline outline-2 font-semibold outline-black -mt-10 rounded-sm bg-white'>
                  <div className='p-4'>
                    <h1 className='text-2xl lg:text-4xl text-left'>
                      ERROR <span className='text-red-500'>404</span>
                    </h1>
                    <h2 className='text-2xl lg:text-4xl'>PAGE NOT FOUND</h2>
                  </div>
                  <article className='text-red-500 text-left pl-4 border-t-2 border-solid border-black p-2'>
                    <h3 className='uppercase'>But you found a friend 💖</h3>
                  </article>
                </article>
              </section>
            </section>

            <section className='flex justify-end lg:mr-20'>
              <ResponsiveImage
                folder='pages/error'
                name='404-page-not-found-cat'
                alt='A funny and cute lost cat for the error page.'
                width={658}
                height={683}
                sizes='658px'
                priority
                className='shrink-0'
                imgClassName=''
              />
            </section>
          </main>
        </div>
      </div>
    </>
  );
}

export default Error404;
