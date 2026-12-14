import React from 'react';
// Constants
import { HOME_PAGE_URL } from '@/utils/constants/routes';
// Data
import { helmetData } from '@/utils/data/helmetData';
import {
  homePageAdditionalMeta,
  homePageStructuredData,
  websiteStructuredData,
} from '@/utils/data/metaData';
// Components
import { HelmetItem } from '@/components/utils/HelmetItem';
import FooterComponent from '@/components/footer/FooterComponent';
import HomePageMainContainer from '@/components/home/HomePageMainContainer';
import HomePageHeader from '@/components/home/HomePageHeader';
import Navbar from '@/components/nav/Navbar';
import BackToTopButton from '@/components/utils/BackToTopButton';
import FloatingButtons from '@/components/utils/FloatingButtons';

const HomePage = React.memo(() => {
  const pageHelmet = helmetData[HOME_PAGE_URL];

  return (
    <>
      <HelmetItem
        PageName={pageHelmet.pageName}
        title={pageHelmet.title}
        desc={pageHelmet.desc}
        indexing={pageHelmet.indexing}
        additionalMeta={homePageAdditionalMeta}
        structuredData={[homePageStructuredData, websiteStructuredData]}
        canonicalPath={HOME_PAGE_URL}
      />

      {/* Page */}
      <div className='grid min-h-screen overflow-hidden bg-colour1 text-colour2 dark:bg-colour2 dark:text-colour1 font-poppins'>
        <div className='grid'>
          <Navbar />

          <HomePageHeader />

          {/* Main page content */}
          <HomePageMainContainer />

          {/* Footer */}
          <FooterComponent />
        </div>

        <BackToTopButton />
        <FloatingButtons />
      </div>
    </>
  );
});

export default HomePage;
