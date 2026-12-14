// Contact form rules. Pure, so they can be unit-tested.
// Same fields as the old server: firstName, lastName, email, phoneNumber,
// location, businessName, message. The form requires first name, last name,
// email and message; phone number, location and business name are optional
// (the old server wrongly required a phone number, so a blank phone failed).
import { sanitizeText, sanitizeEmail } from './sanitize.js';

const REQUIRED_CONTACT_FORM_FIELDS = [
  { name: 'firstName', message: 'First name is required' },
  { name: 'lastName', message: 'Last name is required' },
  { name: 'email', message: 'Email is required' },
  { name: 'message', message: 'Message is required' },
];

// Spam trap. The form carries a field people never see (bots fill in every
// field) and how long the form was open (a script sends at once, and a bot
// posting straight to the API sends no time at all).
export const SPAM_TRAP_FIELD = 'hp_website';
export const MIN_FORM_TIME_MS = 3000;

// Why a body looks like a bot's, or null when it looks like a person's
export function spamReason(body = {}) {
  if (String(body?.[SPAM_TRAP_FIELD] ?? '').trim()) return 'hidden field filled in';
  if (body?.formTimeMs == null) return 'no form time';
  const openFor = Number(body.formTimeMs);
  if (!Number.isFinite(openFor) || openFor < MIN_FORM_TIME_MS) return 'sent too fast';
  return null;
}

// Body -> every field cleaned (tags stripped, trimmed, capped; email lower-cased).
// Missing optional fields become ''.
export function cleanContactForm(body = {}) {
  const text = (value, maxLength) => sanitizeText(value, { maxLength }) ?? '';
  return {
    firstName: text(body?.firstName, 120),
    lastName: text(body?.lastName, 120),
    email: sanitizeEmail(body?.email) ?? '',
    phoneNumber: text(body?.phoneNumber, 40),
    location: text(body?.location, 200),
    businessName: text(body?.businessName, 200),
    message: text(body?.message, 5000),
  };
}

// Cleaned values -> { isValid, fieldErrors }
export function validateContactForm(values) {
  const fieldErrors = {};
  REQUIRED_CONTACT_FORM_FIELDS.forEach(({ name, message }) => {
    if (!values[name]) fieldErrors[name] = message;
  });
  return { isValid: Object.keys(fieldErrors).length === 0, fieldErrors };
}

// First problem, as one sentence for the 400 response
export const validationMessage = (result) => Object.values(result.fieldErrors)[0] || 'Invalid contact form.';

// The notification email's data, as the old server built it. The visitor's own
// business name is formBusinessName; businessName/businessUrl/year are the site's,
// for the footer (the old template showed the visitor's business there and
// left the URL and year blank).
export function buildContactEmailContext(values, site) {
  return {
    title: 'New Contact Form Submission',
    heading: 'You’ve received a new message from your website!',
    firstName: values.firstName,
    lastName: values.lastName,
    email: values.email,
    phoneNumber: values.phoneNumber,
    location: values.location,
    formBusinessName: values.businessName,
    message: values.message,
    businessName: site.businessName,
    businessUrl: site.businessUrl,
    year: site.year,
  };
}
