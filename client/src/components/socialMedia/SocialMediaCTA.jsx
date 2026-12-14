import React from 'react';
// Constants
import { INSTAGRAM_URL } from '@/utils/constants/links';
// Icons
import { FaInstagram } from 'react-icons/fa';

// Only Instagram is a real profile; the old site showed just this one
function SocialMediaCTA() {
  return (
    <section className='grid w-fit mx-auto'>
      <div className='grid grid-flow-col gap-2'>
        <a
          href={INSTAGRAM_URL}
          target='_blank'
          rel='noopener noreferrer'
          aria-label='Instagram'
          title='Instagram'
          className='grid items-center justify-center text-3xl'
        >
          <FaInstagram aria-hidden='true' />
        </a>
      </div>
    </section>
  );
}

export default SocialMediaCTA;
