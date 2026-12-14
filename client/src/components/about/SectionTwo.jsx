import React from 'react';
import { useInView } from 'react-intersection-observer';
// Components
import ResponsiveImage from '@/components/common/ResponsiveImage';

function SectionTwo() {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.2,
  });

  return (
    <section className='grid w-full py-12' ref={ref}>
      <div className='grid w-full lg:grid-cols-rev container mx-auto gap-x-12 h-fit gap-y-8 px-8 sm:px-10'>
        {/* Text */}
        <section className='grid items-center'>
          <article
            className={`grid h-fit gap-y-6 text-left opacity-0 p-4 rounded-lg ${
              inView ? 'fade-up-hard-animation' : ''
            }`}
          >
            <div className='grid gap-y-4'>
              <h2 className='text-2xl lg:text-3xl font-semibold'>
                In the Studio:
              </h2>
              <p className='text-base md:text-lg font-thin'>
                Every creation is the result of hours of
                focus and passion — playful experimentation striving for perfection.
              </p>
              <p className='text-sm italic text-gray-500'>
                This isn’t just work. It’s love in motion.
              </p>
            </div>
          </article>
        </section>

        {/* Image */}
        <section className='grid h-fit relative -ml-4 lg:ml-0'>
          <figure className='z-10'>
            <ResponsiveImage
              folder='people'
              name='phoenix-headdress-at-pride'
              alt='The artist working joyfully in the studio on a headdress'
              width={792}
              height={1266}
              sizes='(min-width: 1024px) 20vw, 100vw'
              className='w-full lg:max-w-[20vw]'
              imgClassName='h-full! object-contain object-center'
            />
            <figcaption className='sr-only'>
              The artist smiling while working on a custom feather headdress.
            </figcaption>
          </figure>
          <div className='absolute border-4 border-colour8 border-solid -top-4 -right-4 lg:-top-10 lg:-right-10 h-full w-full'></div>
        </section>
      </div>
    </section>
  );
}

export default SectionTwo;
