import React from 'react';
// Constants
import { ADMIN_CONTACT_FORM_PAGE_URL } from '@/utils/constants/routes';
// Data
import { helmetData } from '@/utils/data/helmetData';
// Components
import { HelmetItem } from '@/components/utils/HelmetItem';
import Navbar from '@/components/nav/Navbar';
import ContactFormAdminPageMainContainer from '@/components/contact/admin/ContactFormAdminPageMainContainer';

// The owner's contact forms (inside the AdminOnly guard in src/routes.js)
function ContactFormAdminPage() {
  const pageHelmet = helmetData[ADMIN_CONTACT_FORM_PAGE_URL];

  return (
    <>
      <HelmetItem
        PageName={pageHelmet.pageName}
        indexing={pageHelmet.indexing}
        canonicalPath={ADMIN_CONTACT_FORM_PAGE_URL}
      />

      {/* Document-level semantic wrapper */}
      <div
        className='grid min-h-screen overflow-hidden bg-colour3 dark:bg-colour2 text-colour2 dark:text-colour1 font-poppins'
        aria-label='Admin Contact Form Page'
      >
        <div className='grid grid-rows-reg'>
          {/* Navigation */}
          <Navbar />

          {/* Main content */}
          <ContactFormAdminPageMainContainer />
        </div>
      </div>
    </>
  );
}

export default ContactFormAdminPage;
