import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
// Placeholder SMTP settings so emailHandler can load (nothing is sent)
vi.hoisted(() => {
  process.env.EMAIL_HOST ??= 'smtp.example.test';
  process.env.EMAIL_PORT ??= '465';
  process.env.CONTACT_ADMIN_RECIEVER_EMAIL = 'owner@example.test';
});

// Prisma, events and email are mocked: no database, no mail server
const createContactFormInDB = vi.fn();
const findAllContactForms = vi.fn();
const deleteContactFormById = vi.fn();
const deleteAllContactFormsFromDB = vi.fn();
vi.mock('../src/domain/contact.js', () => ({
  createContactFormInDB,
  findAllContactForms,
  deleteContactFormById,
  deleteAllContactFormsFromDB,
}));
const sendContactEmail = vi.fn();
vi.mock('../src/services/email/emailHandler.js', () => ({ sendContactEmail }));
const createAppEvent = vi.fn(async () => ({}));
vi.mock('../src/event/events.js', async (importOriginal) => ({
  ...(await importOriginal()),
  createAppEvent,
}));
// Sign-in: the test user is whatever the next test sets
let sessionUser = null;
vi.mock('../src/auth.js', () => ({
  auth: { api: { getSession: async () => (sessionUser ? { user: { id: sessionUser.id } } : null) } },
}));
vi.mock('../src/domain/users.js', () => ({
  findUserByIdForAuth: async () => sessionUser,
  findUserById: async () => sessionUser,
}));

const { default: app } = await import('../src/server.js');

const URL = '/api/contact/create-new-contact-form';
const body = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'Ada@Example.Test',
  phoneNumber: '07000 000000',
  location: 'London',
  businessName: 'Analytical Engines',
  message: 'A headdress, please',
  formTimeMs: 20000, // the form was open 20 seconds (spam trap)
};

beforeEach(() => {
  vi.clearAllMocks();
  sessionUser = null;
  createContactFormInDB.mockImplementation(async (data) => ({ id: 'form-1', ...data }));
  sendContactEmail.mockResolvedValue(true);
});

describe('POST create-new-contact-form', () => {
  it('saves the form, answers 201 and emails the owner with the old subject and template', async () => {
    const res = await request(app).post(URL).send(body);

    expect(res.status).toBe(201);
    expect(res.body.data.contactForm.id).toBe('form-1');
    expect(createContactFormInDB).toHaveBeenCalledWith(
      expect.objectContaining({ firstName: 'Ada', email: 'ada@example.test', phoneNumber: '07000 000000', businessName: 'Analytical Engines' })
    );

    expect(sendContactEmail).toHaveBeenCalledTimes(1);
    const [to, subject, template, context] = sendContactEmail.mock.calls[0];
    expect(to).toBe('owner@example.test');
    expect(subject).toBe('New Contact Form Recieved');
    expect(template).toBe('contactFormNotification');
    expect(context).toMatchObject({
      title: 'New Contact Form Submission',
      heading: 'You’ve received a new message from your website!',
      firstName: 'Ada',
      message: 'A headdress, please',
      businessName: 'Phoenix Headdress',
    });
  });

  it('accepts a submission with no phone number (the form says it is optional)', async () => {
    const { phoneNumber: _p, location: _l, businessName: _b, ...required } = body;
    const res = await request(app).post(URL).send(required);
    expect(res.status).toBe(201);
    expect(createContactFormInDB).toHaveBeenCalledWith(expect.objectContaining({ phoneNumber: '' }));
    expect(sendContactEmail).toHaveBeenCalledTimes(1);
  });

  it.each(['firstName', 'lastName', 'email', 'message'])('answers 400 and saves nothing when %s is missing', async (field) => {
    const res = await request(app).post(URL).send({ ...body, [field]: '' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/required/);
    expect(createContactFormInDB).not.toHaveBeenCalled();
    expect(sendContactEmail).not.toHaveBeenCalled();
  });

  it.each([
    ['the hidden field is filled in', { hp_website: 'https://spam.example' }],
    ['the form was sent too fast', { formTimeMs: 400 }],
    ['there is no form time (a post straight to the API)', { formTimeMs: undefined }],
  ])('answers 201 to a bot but saves and emails nothing when %s', async (_label, extra) => {
    const res = await request(app).post(URL).send({ ...body, ...extra });
    expect(res.status).toBe(201);
    expect(createContactFormInDB).not.toHaveBeenCalled();
    expect(sendContactEmail).not.toHaveBeenCalled();
  });

  it('still answers 201 when the notification email fails (the form is saved)', async () => {
    sendContactEmail.mockResolvedValue(false);
    const res = await request(app).post(URL).send(body);
    expect(res.status).toBe(201);
  });

  it('answers 500 with a generic message when the database fails', async () => {
    createContactFormInDB.mockRejectedValue(new Error('db down'));
    const res = await request(app).post(URL).send(body);
    expect(res.status).toBe(500);
    expect(res.body.message).toBe('Internal Server Error.');
    expect(sendContactEmail).not.toHaveBeenCalled();
  });
});

describe('admin routes', () => {
  it('refuse a visitor with no session (401) and a plain USER (403)', async () => {
    let res = await request(app).get('/api/contact/get-all-contact-forms');
    expect(res.status).toBe(401);

    sessionUser = { id: 'u1', role: 'USER' };
    res = await request(app).get('/api/contact/get-all-contact-forms');
    expect(res.status).toBe(403);
    res = await request(app).delete('/api/contact/delete-contact-form/form-1');
    expect(res.status).toBe(403);
    res = await request(app).delete('/api/contact/delete-all-contact-forms');
    expect(res.status).toBe(403);
    expect(findAllContactForms).not.toHaveBeenCalled();
  });

  it('let an ADMIN and a DEVELOPER read and delete forms', async () => {
    findAllContactForms.mockResolvedValue([{ id: 'form-1' }]);
    deleteContactFormById.mockResolvedValue({ id: 'form-1' });
    deleteAllContactFormsFromDB.mockResolvedValue({ count: 1 });

    for (const role of ['ADMIN', 'DEVELOPER']) {
      sessionUser = { id: 'u1', role };
      let res = await request(app).get('/api/contact/get-all-contact-forms');
      expect(res.status).toBe(200);
      expect(res.body.data.contactForms).toHaveLength(1);
      res = await request(app).delete('/api/contact/delete-contact-form/form-1');
      expect(res.status).toBe(200);
      res = await request(app).delete('/api/contact/delete-all-contact-forms');
      expect(res.status).toBe(200);
    }
  });
});

describe('users and auth', () => {
  it('get-logged-in-user needs a session', async () => {
    expect((await request(app).get('/api/users/user/get-logged-in-user')).status).toBe(401);
    sessionUser = { id: 'u1', role: 'ADMIN' };
    const res = await request(app).get('/api/users/user/get-logged-in-user');
    expect(res.status).toBe(200);
    expect(res.body.data.user.role).toBe('ADMIN');
  });

  it('serves the API status page and a JSON 404 for unknown API routes', async () => {
    expect((await request(app).get('/')).status).toBe(200);
    const res = await request(app).get('/api/nope').set('Accept', 'application/json');
    expect(res.status).toBe(404);
  });
});
