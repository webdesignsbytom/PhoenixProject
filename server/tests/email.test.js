import { describe, it, expect, vi, beforeEach } from 'vitest';
import { sendContactEmail } from '../src/services/email/emailHandler.js';

// Fake nodemailer transport (real templates still render)
const sentEmails = [];

vi.mock('nodemailer', () => ({
  default: {
    createTransport: () => {
      const plugins = {};
      const transporter = {
        use(step, plugin) {
          (plugins[step] ||= []).push(plugin);
          return transporter;
        },
        async sendMail(mailOptions) {
          const mail = { data: { ...mailOptions } };
          for (const plugin of plugins.compile || []) {
            await new Promise((resolve, reject) => {
              plugin(mail, (err) => (err ? reject(err) : resolve()));
            });
          }
          sentEmails.push(mail.data);
          return { messageId: 'test-message-id' };
        },
      };
      return transporter;
    },
  },
}));

beforeEach(() => {
  sentEmails.length = 0;
});

describe('emailHandler — real template, faked transport', () => {
  const context = {
    title: 'New Contact Form Submission',
    heading: 'You’ve received a new message from your website!',
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada@example.test',
    phoneNumber: '07000 000000',
    location: 'London',
    formBusinessName: 'Analytical Engines',
    message: 'Hello from the contact form',
    businessName: 'Phoenix Headdress',
    businessUrl: 'www.phoenixheaddress.com',
    year: 2026,
  };

  it('renders the real contactFormNotification.handlebars with the given data', async () => {
    const ok = await sendContactEmail('admin@example.test', 'New Contact Form Recieved', 'contactFormNotification', context);

    expect(ok).toBe(true);
    expect(sentEmails).toHaveLength(1);

    const [sent] = sentEmails;
    expect(sent.to).toBe('admin@example.test');
    expect(sent.subject).toBe('New Contact Form Recieved');
    expect(sent.from).toContain(process.env.CONTACT_ADMIN_EMAIL);
    expect(sent.html).toContain('New Contact Form Submission');
    for (const text of ['Ada', 'Lovelace', 'ada@example.test', '07000 000000', 'London', 'Analytical Engines', 'Hello from the contact form']) {
      expect(sent.html).toContain(text);
    }
    // The footer is the site's, not the visitor's
    expect(sent.html).toContain('Phoenix Headdress. All rights reserved.');
    expect(sent.html).not.toContain('Project Type');
  });

  it('still renders when the optional fields are blank', async () => {
    const ok = await sendContactEmail('admin@example.test', 'x', 'contactFormNotification', {
      ...context,
      phoneNumber: '',
      location: '',
      formBusinessName: '',
    });
    expect(ok).toBe(true);
    expect(sentEmails[0].html).toContain('Phone Number:');
  });

  it('returns false (does not throw) for a template that does not exist', async () => {
    const ok = await sendContactEmail('admin@example.test', 'x', 'does-not-exist', {});
    expect(ok).toBe(false);
    expect(sentEmails).toHaveLength(0);
  });
});
