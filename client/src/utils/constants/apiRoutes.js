// Auth (better-auth) and the signed-in user
export const LOGIN_EMAIL_API = '/api/auth/sign-in/email';
export const SIGNOUT_API = '/api/auth/sign-out';
export const GET_LOGGED_IN_USER_API = '/api/users/user/get-logged-in-user';

// Contact form
export const SUBMIT_CONTACT_FORM_API = '/api/contact/create-new-contact-form';
export const GET_ALL_CONTACT_FROMS_API = '/api/contact/get-all-contact-forms';
export const DELETE_CONTACT_FORM_API = '/api/contact/delete-contact-form'; // append /:contactFormId
export const DELETE_ALL_CONTACT_FORM_API = '/api/contact/delete-all-contact-forms';
