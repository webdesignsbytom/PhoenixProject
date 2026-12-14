import React from 'react';
// Constants
import { LOGIN_PAGE_URL } from '@/utils/constants/routes';
// Data
import { helmetData } from '@/utils/data/helmetData';
// Components
import { HelmetItem } from '@/components/utils/HelmetItem';
import Navbar from '@/components/nav/Navbar';
import LoginForm from '@/components/forms/LoginForm';

// The owner's sign-in (the site has no sign-up). Drawn in the browser only.
function LoginPage() {
  const pageHelmet = helmetData[LOGIN_PAGE_URL];

  return (
    <>
      <HelmetItem
        PageName={pageHelmet.pageName}
        desc={pageHelmet.desc}
        indexing={pageHelmet.indexing}
        canonicalPath={LOGIN_PAGE_URL}
      />

      <div className='grid min-h-screen w-full bg-colour1 text-colour2 dark:bg-colour2 dark:text-colour1 font-poppins'>
        {/* One row: the navbar is fixed, so main fills the page and centres the form */}
        <div className='grid w-full h-full'>
          <Navbar />

          <main
            id='main-content'
            role='main'
            tabIndex={-1}
            className='grid w-full h-full'
            aria-labelledby='login-page-heading'
          >
            <div className='grid w-full h-full justify-center items-center px-8 pt-24 pb-12'>
              <section
                className='grid border-4 border-colour2 border-solid shadow-2xl bg-colour3 text-colour2 min-w-sm max-w-full'
                aria-labelledby='login-page-heading'
              >
                <div className='grid grid-rows-reg gap-6 w-full h-full px-8 py-6'>
                  <header className='grid text-center'>
                    <h1
                      id='login-page-heading'
                      className='text-xl font-bold leading-tight tracking-tight md:text-2xl'
                    >
                      Sign in
                    </h1>
                  </header>

                  <section aria-label='Login form'>
                    <LoginForm />
                  </section>
                </div>
              </section>
            </div>
          </main>
        </div>
      </div>
    </>
  );
}

export default LoginPage;
