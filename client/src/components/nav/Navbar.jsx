import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router';
// Icons
import { IoMdMenu } from 'react-icons/io';
import { IoCloseOutline } from 'react-icons/io5';
// Constants
import { ADMIN_PAGE_URL, HOME_PAGE_URL } from '@/utils/constants/routes';
import { CompanyName } from '@/utils/constants/constants';
// Data
import { NAV_LINKS } from '@/utils/data/navData';
// Auth
import { useAuth } from '@/auth/AuthContext';
import { hasRole, ROLES } from '@/utils/user/permissions';
// Images
import PhoenixLogo from '@/assets/images/logos/phoenix-headdress-logo.svg';
// Components
import AppAnchor from '@/components/common/AppAnchor';
import SocialMediaCTA from '@/components/socialMedia/SocialMediaCTA';

function Navbar() {
  const { user } = useAuth();
  // Admin link only for those the admin guard lets in (AuthenticateAdmin).
  // The build draws pages signed out, so it is added in the browser only.
  const navLinks = hasRole(user, ROLES.ADMIN, ROLES.DEVELOPER)
    ? [...NAV_LINKS, { path: ADMIN_PAGE_URL, label: 'Admin' }]
    : NAV_LINKS;

  const [isPhoneNavOpen, setIsPhoneNavOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 1);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const togglePhoneNav = () => {
    setIsPhoneNavOpen((prev) => !prev);
  };

  return (
    <nav
      role='navigation'
      aria-label='Main Navigation'
      className={`fixed w-full top-0 left-0 z-50 transition-colors duration-75 ${
        isScrolled
          ? 'bg-colour1/80 dark:bg-colour2/80 duration-75'
          : 'bg-transparent duration-75'
      }`}
    >
      {/* Skip to content (the site's only skip link) */}
      <AppAnchor
        href='#main-content'
        className='sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-max focus:bg-colour1 focus:text-colour2 focus:border-2 focus:border-solid focus:border-colour2 focus:px-4 focus:py-2'
      >
        Skip to main content
      </AppAnchor>

      <section
        className={`grid grid-flow-col px-4 duration-300 ${
          isScrolled ? 'py-2' : 'py-4'
        }`}
      >
        <section className='lg:hidden'>
          <section className='pt-1'>
            <NavLink
              to={HOME_PAGE_URL}
              aria-label={`${CompanyName} homepage`}
              className='grid grid-flow-col gap-x-2 items-center'
            >
              <figure className='w-8 h-8'>
                <img
                  src={PhoenixLogo}
                  alt=''
                  width={32}
                  height={32}
                  className='w-8 h-8 min-w-8 z-50 object-contain'
                />
              </figure>
              <span className='sr-only'>{CompanyName}</span>
            </NavLink>
          </section>
        </section>

        <section className='grid justify-end lg:justify-center'>
          {/* Mobile screen */}
          <button
            type='button'
            aria-label='Toggle navigation menu'
            aria-expanded={isPhoneNavOpen}
            aria-controls='phone-nav'
            onClick={togglePhoneNav}
            className='grid lg:hidden w-fit h-fit items-center justify-center text-4xl text-colour2 dark:text-colour1 cursor-pointer'
          >
            <IoMdMenu className='active:scale-90 duration-300' />
          </button>

          {/* Large screen */}
          <ul className='hidden text-colour2 border-b-2 border-solid border-colour1 dark:border-colour1 lg:grid grid-flow-col gap-y-6 gap-4 2xl:gap-6 items-center dark:text-colour1'>
            {navLinks.map(({ path, label }) => (
              <NavItem key={label} url={path} title={label} />
            ))}
          </ul>
        </section>
      </section>

      {/* Phone navbar (not focusable while closed) */}
      <section
        id='phone-nav'
        inert={!isPhoneNavOpen}
        className={`phone-nav grid items-center gap-4 bg-colour1 dark:bg-colour2 min-h-screen ${
          isPhoneNavOpen ? 'is-open' : ''
        }`}
      >
        {/* Close Button */}
        <button
          type='button'
          onClick={togglePhoneNav}
          aria-label='Close navigation menu'
          className='absolute top-4 right-4 grid items-center text-colour2 dark:text-colour1 text-4xl font-bold cursor-pointer active:scale-90 transition-transform duration-300 '
        >
          <IoCloseOutline />
        </button>

        {/* Menu */}
        <div className='-mt-12'>
          <ul className='grid gap-y-3 md:gap-y-4 items-center justify-center h-fit text-center text-colour2 dark:text-colour1 py-10'>
            {navLinks.map(({ path, label }) => (
              <NavItem key={label} url={path} title={label} />
            ))}
          </ul>

          <SocialMediaCTA />
        </div>
      </section>
    </nav>
  );
}

const NavItem = ({ url, title }) => (
  <li className='active:scale-90 mx-auto'>
    <NavLink
      to={url}
      end={url === HOME_PAGE_URL}
      prefetch='intent'
      aria-label={`${title} page navigation tab`}
      className={({ isActive }) =>
        `tracking-widest lg:tracking-normal text-2xl lg:text-lg relative px-4 py-2 transition duration-300 hover:text-colour6 dark:hover:text-colour6 active:scale-75 flex items-center gap-2 ${
          isActive
            ? 'text-colour5 font-semibold dark:text-colour1'
            : 'text-colour2 dark:text-colour1'
        }`
      }
    >
      {title}
    </NavLink>
  </li>
);

export default Navbar;
