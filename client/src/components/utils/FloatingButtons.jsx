import React, { useEffect, useState } from 'react';
// Icons
import { FaChevronUp } from 'react-icons/fa';
import { MdOutlineEmail } from 'react-icons/md';
// Constants
import { CompanyEmailAddress } from '@/utils/constants/constants';

// Phones only (sm:hidden): "Email Me" on the left, back to top on the right
function FloatingButtons() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      setVisible(window.scrollY > 300);
    };

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      className={`fixed bottom-6 z-50 flex items-center justify-between w-full px-6 pointer-events-none sm:hidden ${
        visible ? 'opacity-100' : 'opacity-0'
      } transition-opacity duration-300`}
    >
      {/* Email button (left side) */}
      <a
        href={`mailto:${CompanyEmailAddress}`}
        tabIndex={visible ? undefined : -1}
        className='pointer-events-auto flex items-center gap-2 bg-black text-white dark:bg-white dark:text-black px-4 py-2 rounded-full shadow-lg'
      >
        <MdOutlineEmail aria-hidden='true' />

        <span className='text-sm font-medium'>Email Me</span>
      </a>

      {/* Back to top button (right side) */}
      <button
        type='button'
        onClick={scrollToTop}
        tabIndex={visible ? undefined : -1}
        className='pointer-events-auto p-3 rounded-full bg-black text-white dark:bg-white dark:text-black shadow-lg'
        aria-label='Back to Top'
      >
        <FaChevronUp aria-hidden='true' />
      </button>
    </div>
  );
}

export default FloatingButtons;
