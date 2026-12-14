import React, { useEffect, useRef, useState } from 'react';
// Api
import client from '@/api/client';
// Data
import { emptyContactFormData } from '@/utils/data/formData';
// Utils
import LoadingSpinner from '@/components/utils/LoadingSpinner';
// Constants
import { SUBMIT_CONTACT_FORM_API } from '@/utils/constants/apiRoutes';

function ContactForm() {
  const submitStates = ['waiting', 'inprogress', 'failed', 'success'];

  const [formData, setFormData] = useState(emptyContactFormData);
  const [submitState, setSubmitState] = useState(submitStates[0]); // Default to "waiting"
  const [errors, setErrors] = useState({});

  // Spam trap (the server's spamReason): a hidden field only bots fill in, and
  // how long the form has been open, timed from when it appears in the browser
  const spamTrapRef = useRef(null);
  const openedAtRef = useRef(null);
  useEffect(() => {
    openedAtRef.current = Date.now();
  }, []);

  const handleChange = (e) => {
    setSubmitState(submitStates[0]); // "inprogress"

    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.firstName) newErrors.firstName = 'First name is required';
    if (!formData.lastName) newErrors.lastName = 'Last name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.message) newErrors.message = 'Message is required';
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitState(submitStates[1]); // "inprogress"

    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
    } else {
      const payload = {
        ...formData,
        hp_website: spamTrapRef.current?.value || '',
        formTimeMs: openedAtRef.current ? Date.now() - openedAtRef.current : 0,
      };

      client
        .post(SUBMIT_CONTACT_FORM_API, payload, false)
        .then(() => {
          setSubmitState(submitStates[3]); // "success"
          setFormData(emptyContactFormData);
          setErrors({});
          openedAtRef.current = Date.now(); // a second message is timed afresh
        })
        .catch((err) => {
          console.error('Unable to submit contact request', err);
          setSubmitState(submitStates[2]); // "failed"
        });
    }
  };

  return (
    <form onSubmit={handleSubmit} className='grid gap-y-4'>
      {/* Spam trap: off-screen and hidden from screen readers and the keyboard,
          so only bots fill it in. Leave it empty. */}
      <div aria-hidden='true' className='absolute -left-[9999px] top-auto w-px h-px overflow-hidden'>
        <label htmlFor='hp_website'>Leave this field empty</label>
        <input
          ref={spamTrapRef}
          type='text'
          id='hp_website'
          name='hp_website'
          tabIndex={-1}
          autoComplete='off'
          defaultValue=''
        />
      </div>

      {/* 1st row */}
      <section className='lg:grid lg:grid-cols-2 gap-2'>
        <div className=''>
          <label
            className='block text-colour7 text-sm font-bold'
            htmlFor='firstName'
          >
            First Name <span className='text-error-red'>*</span>
          </label>
          <input
            type='text'
            id='firstName'
            name='firstName'
            value={formData.firstName}
            onChange={handleChange}
            autoComplete='on'
            className={`shadow-sm appearance-none border rounded-sm w-full py-2 px-3 text-colour7 leading-tight focus:outline-hidden focus:shadow-outline ${
              errors.firstName ? 'border-error-red' : ''
            }`}
            required
            aria-required='true'
            aria-invalid={errors.firstName ? 'true' : 'false'}
            aria-describedby='firstNameError'
          />
          {errors.firstName && (
            <p id='firstNameError' className='text-error-red text-xs italic'>
              {errors.firstName}
            </p>
          )}
        </div>
        <div className=''>
          <label
            className='block text-colour7 text-sm font-bold'
            htmlFor='lastName'
          >
            Last Name <span className='text-error-red'>*</span>
          </label>
          <input
            type='text'
            id='lastName'
            name='lastName'
            value={formData.lastName}
            onChange={handleChange}
            autoComplete='on'
            className={`shadow-sm appearance-none border rounded-sm w-full py-2 px-3 text-colour7 leading-tight focus:outline-hidden focus:shadow-outline ${
              errors.lastName ? 'border-error-red' : ''
            }`}
            required
            aria-required='true'
            aria-invalid={errors.lastName ? 'true' : 'false'}
            aria-describedby='lastNameError'
          />
          {errors.lastName && (
            <p id='lastNameError' className='text-error-red text-xs italic'>
              {errors.lastName}
            </p>
          )}
        </div>
      </section>
      {/* 2nd row */}
      <section className=''>
        <label className='block text-colour7 text-sm font-bold' htmlFor='email'>
          Email <span className='text-error-red'>*</span>
        </label>
        <input
          type='email'
          id='email'
          name='email'
          value={formData.email}
          onChange={handleChange}
          autoComplete='on'
          className={`shadow-sm appearance-none border rounded-sm w-full py-2 px-3 text-colour7 leading-tight focus:outline-hidden focus:shadow-outline ${
            errors.email ? 'border-error-red' : ''
          }`}
          required
          aria-required='true'
          aria-invalid={errors.email ? 'true' : 'false'}
          aria-describedby='emailError'
        />
        {errors.email && (
          <p id='emailError' className='text-error-red text-xs italic'>
            {errors.email}
          </p>
        )}
      </section>
      {/* 3rd row */}
      <section className='lg:grid lg:grid-cols-2 gap-2'>
        <div className=''>
          <label
            className='block text-colour7 text-sm font-bold'
            htmlFor='businessName'
          >
            Business Name (optional)
          </label>
          <input
            type='text'
            id='businessName'
            name='businessName'
            value={formData.businessName}
            onChange={handleChange}
            className='shadow-sm appearance-none border rounded-sm w-full py-2 px-3 text-colour7 leading-tight focus:outline-hidden focus:shadow-outline'
          />
        </div>
      </section>
      <section className='lg:grid lg:grid-cols-2 gap-2'>
        <div className=''>
          <label
            className='block text-colour7 text-sm font-bold'
            htmlFor='phoneNumber'
          >
            Phone Number (optional)
          </label>
          <input
            type='tel'
            id='phoneNumber'
            name='phoneNumber'
            value={formData.phoneNumber}
            onChange={handleChange}
            className='shadow-sm appearance-none border rounded-sm w-full py-2 px-3 text-colour7 leading-tight focus:outline-hidden focus:shadow-outline'
          />
        </div>
        <div className=''>
          <label
            className='block text-colour7 text-sm font-bold'
            htmlFor='location'
          >
            Location (optional)
          </label>
          <input
            type='text'
            id='location'
            name='location'
            value={formData.location}
            onChange={handleChange}
            className='shadow-sm appearance-none border rounded-sm w-full py-2 px-3 text-colour7 leading-tight focus:outline-hidden focus:shadow-outline'
          />
        </div>
      </section>
      <div className=''>
        <label
          className='block text-colour7 text-sm font-bold'
          htmlFor='message'
        >
          Message <span className='text-error-red'>*</span>
        </label>
        <textarea
          id='message'
          name='message'
          value={formData.message}
          rows={6}
          onChange={handleChange}
          className={`shadow-sm appearance-none border rounded-sm w-full py-2 px-3 text-colour7 leading-tight focus:outline-hidden focus:shadow-outline ${
            errors.message ? 'border-error-red' : ''
          }`}
          required
          aria-required='true'
          aria-invalid={errors.message ? 'true' : 'false'}
          aria-describedby='messageError'
        />
        {errors.message && (
          <p id='messageError' className='text-error-red text-xs italic'>
            {errors.message}
          </p>
        )}
      </div>
      <div className='grid items-center'>
        <button
          type='submit'
          // Black on the coral (6.8:1), white on the dark red hover (white on coral is only 3.1:1)
          className='w-full bg-colour5 hover:bg-colour6 active:bg-colour6 text-colour2 hover:text-colour1 active:text-colour1 py-2 rounded-sm transition'
          aria-label='Submit your form'
          disabled={submitState === submitStates[1]} // "inprogress"
        >
          {submitState === submitStates[1] ? (
            <div className='flex justify-center'>
              <LoadingSpinner xs={true} />
            </div>
          ) : (
            <span>Submit</span>
          )}
        </button>
      </div>

      {submitState === submitStates[2] && ( // "failed"
        <div
          role='alert'
          aria-live='assertive'
          className='text-error-red mt-3 text-center'
        >
          Unable to submit the form. Please try again.
        </div>
      )}
      {submitState === submitStates[3] && ( // "success"
        <div
          role='alert'
          aria-live='polite'
          className='text-green-500 mt-3 text-center'
        >
          Form submitted successfully!
        </div>
      )}
    </form>
  );
}

export default ContactForm;
