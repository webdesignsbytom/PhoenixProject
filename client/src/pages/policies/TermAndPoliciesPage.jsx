import React from 'react';
// Constants
import { LEGAL_AGREEMENTS_PAGE_URL } from '@/utils/constants/routes';
// Data
import { helmetData } from '@/utils/data/helmetData';
import { TermsAndPoliciesDataArray } from '@/utils/data/termsData';
import {
  termsAndPoliciesAdditionalMeta,
  termsAndPoliciesStructuredData,
} from '@/utils/data/metaData';
// Components
import Navbar from '@/components/nav/Navbar';
import { HelmetItem } from '@/components/utils/HelmetItem';

const headers = [
  { id: 'agreements', title: 'Agreements' },
  { id: 'policies', title: 'Policies' },
  { id: 'compliance', title: 'Compliance' },
  { id: 'other', title: 'Other' },
];

function TermAndPoliciesPage() {
  const pageHelmet = helmetData[LEGAL_AGREEMENTS_PAGE_URL];

  return (
    <>
      <HelmetItem
        PageName={pageHelmet.pageName}
        desc={pageHelmet.desc}
        indexing={pageHelmet.indexing}
        additionalMeta={termsAndPoliciesAdditionalMeta}
        structuredData={termsAndPoliciesStructuredData}
        canonicalPath={LEGAL_AGREEMENTS_PAGE_URL}
      />

      {/* Page */}
      <div className='grid min-h-screen font-poppins'>
        <div className='grid grid-rows-reg'>
          {/* Navigation */}
          <Navbar />

          <div className='flex'>
            {/* Sidebar */}
            <nav
              aria-label='Terms and policies sections'
              className='w-64 h-screen sticky top-0 overflow-y-auto bg-gray-100 p-4'
            >
              {/* Policy options */}
              <ul className='space-y-2 text-sm'>
                {headers.map((header) => (
                  <li key={header.id}>
                    <h3 className='text-lg font-semibold text-gray-800'>{header.title}</h3>
                    <ul className='pl-4 space-y-1'>
                      {TermsAndPoliciesDataArray.filter(
                        (section) => section.group === header.id
                      ).map((section) => (
                        <li key={section.id}>
                          <a
                            href={`#${section.id}`}
                            className='text-hyperlink-colour hover:underline block'
                          >
                            {section.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Main Content */}
            <main
              id='main-content'
              tabIndex={-1}
              role='main'
              className='flex-1 p-8 space-y-12 scroll-smooth'
            >
              {/* The old page had no h1; this one is for search engines and screen readers */}
              <h1 className='sr-only'>Terms and Policies</h1>
              {headers.map((header) => (
                <section key={header.id} id={header.id}>
                  <h2 className='text-3xl font-bold mb-8'>{header.title}</h2>
                  {TermsAndPoliciesDataArray.filter(
                    (section) => section.group === header.id
                  ).map((section) => (
                    <div key={section.id} id={section.id}>
                      <h3 className='text-2xl font-semibold mb-4'>{section.title}</h3>
                      {section.content.map((paragraph) => (
                        <p key={paragraph} className='text-gray-700 leading-relaxed mb-4'>
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  ))}
                </section>
              ))}
            </main>
          </div>
        </div>
      </div>
    </>
  );
}

export default TermAndPoliciesPage;
