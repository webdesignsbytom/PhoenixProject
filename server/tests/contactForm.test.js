import { describe, it, expect } from 'vitest';
import {
  cleanContactForm,
  validateContactForm,
  buildContactEmailContext,
  spamReason,
} from '../src/utils/contactForm.js';

describe('spamReason (the spam trap)', () => {
  it('passes a person: hidden field empty, form open 3 seconds or more', () => {
    expect(spamReason({ hp_website: '', formTimeMs: 3000 })).toBeNull();
    expect(spamReason({ formTimeMs: 60000 })).toBeNull();
  });

  it('catches a filled-in hidden field, a missing time and a too-fast send', () => {
    expect(spamReason({ hp_website: 'https://spam.example', formTimeMs: 9000 })).toBe('hidden field filled in');
    expect(spamReason({})).toBe('no form time');
    expect(spamReason()).toBe('no form time');
    expect(spamReason({ formTimeMs: 2999 })).toBe('sent too fast');
    expect(spamReason({ formTimeMs: 'soon' })).toBe('sent too fast');
  });
});

const full = {
  firstName: ' Ada ',
  lastName: 'Lovelace',
  email: 'Ada@Example.Test',
  message: 'Hello',
};

describe('cleanContactForm', () => {
  it('trims, strips tags and lower-cases the email; missing optional fields become empty text', () => {
    expect(cleanContactForm({ ...full, message: '<b>Hi</b>' })).toEqual({
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@example.test',
      phoneNumber: '',
      location: '',
      businessName: '',
      message: 'Hi',
    });
  });

  it('copes with no body at all', () => {
    expect(validateContactForm(cleanContactForm(undefined)).isValid).toBe(false);
  });
});

describe('validateContactForm', () => {
  it('accepts a form with no phone number, location or business name', () => {
    expect(validateContactForm(cleanContactForm(full))).toEqual({ isValid: true, fieldErrors: {} });
  });

  it.each(['firstName', 'lastName', 'email', 'message'])('requires %s', (field) => {
    const result = validateContactForm(cleanContactForm({ ...full, [field]: '  ' }));
    expect(result.isValid).toBe(false);
    expect(Object.keys(result.fieldErrors)).toEqual([field]);
  });
});

describe('buildContactEmailContext', () => {
  it("keeps the old title and heading and uses the site's own footer details", () => {
    const values = cleanContactForm({ ...full, businessName: 'Acme' });
    const context = buildContactEmailContext(values, { businessName: 'Phoenix Headdress', businessUrl: 'www.phoenixheaddress.com', year: 2026 });
    expect(context).toMatchObject({
      title: 'New Contact Form Submission',
      heading: 'You’ve received a new message from your website!',
      formBusinessName: 'Acme',
      businessName: 'Phoenix Headdress',
    });
  });
});
