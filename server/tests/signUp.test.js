import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';

vi.mock('../src/event/events.js', async (importOriginal) => ({
  ...(await importOriginal()),
  createAppEvent: vi.fn(async () => ({})),
}));

// The real better-auth, with no database behind it: a closed sign-up must be
// refused before anything is looked up or written
const { default: app } = await import('../src/server.js');

describe('sign-up is closed', () => {
  it('refuses a public sign-up request', async () => {
    const res = await request(app)
      .post('/api/auth/sign-up/email')
      .send({ email: 'someone@example.test', password: 'a-long-password', name: 'Someone' });

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
    expect(JSON.stringify(res.body)).toMatch(/sign.?up/i);
  });
});
