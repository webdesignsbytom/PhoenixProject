import React from 'react';
// Constants
import { CompanyName, SITE_LANGUAGE } from '@/utils/constants/constants';
// Icons
import {
  IoBusinessOutline,
  IoCallOutline,
  IoLocationOutline,
  IoMailOutline,
  IoReturnUpBackOutline,
  IoTimeOutline,
  IoTrashOutline,
} from 'react-icons/io5';

const chipClass =
  'inline-flex items-center gap-1.5 max-w-full rounded-full bg-colour3 px-3 py-1.5 text-sm text-colour7 dark:bg-white/10 dark:text-colour9';
const chipLinkClass = `${chipClass} hover:bg-colour4 dark:hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-colour6`;

const initialsOf = (firstName, lastName) =>
  `${firstName.trim().charAt(0)}${lastName.trim().charAt(0)}`.toUpperCase() || '?';

// One contact form message, as a card: who sent it, the message, then ways to reply
function ContactFormItem({ form, handleDelete }) {
  const firstName = form.firstName || '';
  const lastName = form.lastName || '';
  const fullName = `${firstName} ${lastName}`.trim() || 'No name given';
  const submitted = new Date(form.createdAt);
  const headingId = `contact-heading-${form.id}`;
  const replyHref = `mailto:${form.email}?subject=${encodeURIComponent(`Re: your message to ${CompanyName}`)}`;

  return (
    <article
      className='grid gap-4 rounded-2xl border border-solid border-colour9/70 bg-colour1 p-5 sm:p-6 text-colour2 shadow-sm transition-shadow hover:shadow-md dark:border-white/10 dark:bg-white/5 dark:text-colour1'
      aria-labelledby={headingId}
    >
      {/* Who and when */}
      <header className='grid grid-cols-a1a items-start gap-4'>
        <div
          className='grid place-items-center size-12 rounded-full bg-colour4 text-lg font-semibold text-colour6'
          aria-hidden='true'
        >
          {initialsOf(firstName, lastName)}
        </div>

        <div className='grid gap-0.5'>
          <h2 id={headingId} className='text-lg font-semibold leading-tight'>
            {fullName}
          </h2>
          {form.businessName && (
            <p className='flex items-center gap-1.5 text-sm text-colour8 dark:text-colour9'>
              <IoBusinessOutline aria-hidden='true' className='shrink-0' />
              <span>{form.businessName}</span>
            </p>
          )}
          <p className='flex items-center gap-1.5 text-xs text-colour8 dark:text-colour9'>
            <IoTimeOutline aria-hidden='true' className='shrink-0' />
            <time dateTime={submitted.toISOString()}>
              {submitted.toLocaleString(SITE_LANGUAGE, { dateStyle: 'medium', timeStyle: 'short' })}
            </time>
          </p>
        </div>

        <button
          type='button'
          onClick={() => handleDelete(form.id)}
          className='rounded-full p-2 text-colour8 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 dark:text-colour9 dark:hover:bg-red-500/15 dark:hover:text-red-400'
          title='Delete this message'
          aria-label={`Delete the message from ${fullName}`}
        >
          <IoTrashOutline size={20} aria-hidden='true' />
        </button>
      </header>

      {/* The message */}
      <blockquote className='whitespace-pre-line rounded-xl border-l-4 border-solid border-colour5 bg-colour3 px-4 py-3 text-colour7 dark:bg-white/5 dark:text-colour9'>
        {form.message || <em className='text-colour8'>No message written.</em>}
      </blockquote>

      {/* Contact details and reply */}
      <footer className='flex flex-wrap items-center gap-2'>
        {form.email && (
          <a href={`mailto:${form.email}`} className={chipLinkClass} title={`Email ${form.email}`}>
            <IoMailOutline aria-hidden='true' className='shrink-0' />
            <span className='truncate'>{form.email}</span>
          </a>
        )}
        {form.phoneNumber && (
          <a
            href={`tel:${form.phoneNumber.replace(/[^\d+]/g, '')}`}
            className={chipLinkClass}
            title={`Call ${form.phoneNumber}`}
          >
            <IoCallOutline aria-hidden='true' className='shrink-0' />
            <span>{form.phoneNumber}</span>
          </a>
        )}
        {form.location && (
          <span className={chipClass}>
            <IoLocationOutline aria-hidden='true' className='shrink-0' />
            <span className='truncate'>{form.location}</span>
          </span>
        )}

        {form.email && (
          <a
            href={replyHref}
            className='ml-auto inline-flex items-center gap-1.5 rounded-full bg-colour6 px-4 py-1.5 text-sm font-semibold text-colour1 transition hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-colour6'
            aria-label={`Reply to ${fullName} by email`}
          >
            <IoReturnUpBackOutline aria-hidden='true' />
            Reply
          </a>
        )}
      </footer>
    </article>
  );
}

export default ContactFormItem;
