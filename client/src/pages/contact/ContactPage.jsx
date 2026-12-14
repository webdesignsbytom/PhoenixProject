import React from 'react';
// Constants
import { CONTACT_PAGE_URL } from '@/utils/constants/routes';
// Data
import { helmetData } from '@/utils/data/helmetData';
import {
  contactPageAdditionalMeta,
  contactPageStructuredData,
} from '@/utils/data/metaData';
// Components
import Navbar from '@/components/nav/Navbar';
import { HelmetItem } from '@/components/utils/HelmetItem';
import ContactPageMainContainer from '@/components/contact/ContactPageMainContainer';

function ContactPage() {
  const pageHelmet = helmetData[CONTACT_PAGE_URL];

  return (
    <>
      <HelmetItem
        PageName={pageHelmet.pageName}
        desc={pageHelmet.desc}
        indexing={pageHelmet.indexing}
        additionalMeta={contactPageAdditionalMeta}
        structuredData={contactPageStructuredData}
        canonicalPath={CONTACT_PAGE_URL}
      />

      {/* Page */}
      <div className='grid grid-rows-[auto_1fr] min-h-screen overflow-hidden bg-colour1 text-colour2 dark:bg-colour2 dark:text-colour1 font-poppins'>
        <div className='grid h-fit'>
          {/* Navigation */}
          <Navbar />
        </div>

        {/* Main page content */}
        <ContactPageMainContainer />
      </div>
    </>
  );
}

export default ContactPage;
