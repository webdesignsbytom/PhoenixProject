import React, { useEffect, useState } from 'react';
// Api
import client from '@/api/client';
// Constants
import {
  GET_ALL_CONTACT_FROMS_API,
  DELETE_CONTACT_FORM_API,
  DELETE_ALL_CONTACT_FORM_API,
} from '@/utils/constants/apiRoutes';
import { CompanyName } from '@/utils/constants/constants';
// Auth
import { useAuth } from '@/auth/AuthContext';
// Components
import ConfirmModal from '@/components/modals/ConfirmModal';
import LoadingSpinner from '@/components/utils/LoadingSpinner';
import ContactFormItem from './ContactFormItem';
// Icons
import {
  IoAlertCircleOutline,
  IoChatbubblesOutline,
  IoLogOutOutline,
  IoTrashOutline,
} from 'react-icons/io5';

function ContactFormAdminPageMainContainer() {
  const { logout } = useAuth();
  const [contactForms, setContactForms] = useState([]);
  const [loading, setLoading] = useState(true);
  // A failed load or delete is shown, so it never reads as "no messages"
  const [errorMessage, setErrorMessage] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [modalContent, setModalContent] = useState({ header: '', message: '' });

  useEffect(() => {
    client
      .get(GET_ALL_CONTACT_FROMS_API, true)
      .then((res) => {
        setContactForms(res?.data?.data?.contactForms || []);
      })
      .catch((err) => {
        console.error('Unable to retrieve contact form data', err);
        setErrorMessage(`Unable to load the contact forms: ${err?.friendlyMessage || 'please try again.'}`);
      })
      .finally(() => setLoading(false));
  }, []);

  const confirmAction = ({ action, header, message }) => {
    setPendingAction(() => action);
    setModalContent({ header, message });
    setModalOpen(true);
  };

  const handleModalConfirm = () => {
    if (pendingAction) pendingAction();
    setModalOpen(false);
  };

  const handleDelete = (id) => {
    confirmAction({
      header: 'Delete this message?',
      message: 'It will be removed for good. This cannot be undone.',
      action: () => {
        setErrorMessage('');
        client
          .delete(`${DELETE_CONTACT_FORM_API}/${id}`, true)
          .then(() => {
            setContactForms((prev) => prev.filter((form) => form.id !== id));
          })
          .catch((err) => {
            console.error('Failed to delete contact form', err);
            setErrorMessage(`Unable to delete that contact form: ${err?.friendlyMessage || 'please try again.'}`);
          });
      },
    });
  };

  const handleDeleteAll = () => {
    confirmAction({
      header: 'Delete every message?',
      message: `${contactForms.length === 1 ? 'The only message' : `All ${contactForms.length} messages`} will be removed for good. This cannot be undone.`,
      action: () => {
        setErrorMessage('');
        client
          .delete(DELETE_ALL_CONTACT_FORM_API, true)
          .then(() => {
            setContactForms([]);
          })
          .catch((err) => {
            console.error('Failed to delete all contact forms', err);
            setErrorMessage(`Unable to delete the contact forms: ${err?.friendlyMessage || 'please try again.'}`);
          });
      },
    });
  };

  const count = contactForms.length;
  const summary = loading
    ? 'Loading messages…'
    : count
      ? `${count} message${count === 1 ? '' : 's'}, newest first`
      : 'No messages';

  return (
    <main
      id='main-content'
      tabIndex={-1}
      role='main'
      className='grid w-full h-full'
      aria-label='Admin contact form page'
    >
      {/* pt-28 clears the site's fixed navbar */}
      <div className='grid content-start gap-6 w-full max-w-4xl mx-auto px-4 sm:px-8 pt-28 pb-16'>
        {/* Header */}
        <header className='grid gap-4 sm:grid-cols-rev sm:items-end border-b border-solid border-colour9 pb-6 dark:border-white/15'>
          <div className='grid gap-1'>
            <p className='text-xs font-semibold uppercase tracking-widest text-colour6 dark:text-colour5'>
              {CompanyName} admin
            </p>
            <h1 className='text-3xl md:text-4xl font-bold tracking-tight'>Contact forms</h1>
            <p className='text-sm text-colour8 dark:text-colour9' aria-live='polite'>
              {summary}
            </p>
          </div>

          <div className='flex flex-wrap gap-2'>
            {count > 0 && (
              <button
                type='button'
                onClick={handleDeleteAll}
                className='inline-flex items-center gap-2 rounded-full border border-solid border-red-300 px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 dark:border-red-400/40 dark:text-red-400 dark:hover:bg-red-500/10'
                aria-describedby='delete-all-description'
              >
                <IoTrashOutline aria-hidden='true' />
                Delete all
              </button>
            )}
            <span id='delete-all-description' className='sr-only'>
              Deletes every stored contact form message permanently
            </span>
            <button
              type='button'
              onClick={logout}
              className='inline-flex items-center gap-2 rounded-full border border-solid border-colour9 px-4 py-2 text-sm font-semibold transition-colors hover:bg-colour4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-colour6 dark:border-white/20 dark:hover:bg-white/10'
            >
              <IoLogOutOutline aria-hidden='true' />
              Log out
            </button>
          </div>
        </header>

        {errorMessage && (
          <p
            role='alert'
            className='flex items-start gap-2 rounded-xl border border-solid border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-300'
          >
            <IoAlertCircleOutline aria-hidden='true' className='mt-0.5 shrink-0' size={18} />
            <span>{errorMessage}</span>
          </p>
        )}

        {/* Messages */}
        <section aria-label={`Contact form messages sent to ${CompanyName}`}>
          {count > 0 ? (
            <ul className='grid gap-4'>
              {contactForms.map((form) => (
                <li key={form.id}>
                  <ContactFormItem form={form} handleDelete={handleDelete} />
                </li>
              ))}
            </ul>
          ) : loading ? (
            <div className='grid place-items-center gap-3 py-20' role='status'>
              <LoadingSpinner md />
              <p className='text-sm text-colour8 dark:text-colour9'>Loading messages…</p>
            </div>
          ) : (
            !errorMessage && (
              <div className='grid place-items-center gap-3 rounded-2xl border-2 border-dashed border-colour9 px-6 py-20 text-center dark:border-white/15'>
                <IoChatbubblesOutline aria-hidden='true' size={40} className='text-colour5' />
                <p className='text-lg font-semibold'>No messages yet</p>
                <p className='text-sm text-colour8 dark:text-colour9'>
                  Messages sent through the contact form show up here.
                </p>
              </div>
            )
          )}
        </section>
      </div>

      {/* Confirm Modal */}
      {modalOpen && (
        <ConfirmModal
          onClose={() => setModalOpen(false)}
          onConfirm={handleModalConfirm}
          header={modalContent.header}
          message={modalContent.message}
          confirmLabel='Delete'
          danger
        />
      )}
    </main>
  );
}

export default ContactFormAdminPageMainContainer;
