import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
// Placeholder SMTP settings so emailHandler can load (nothing is sent)
vi.hoisted(() => {
  process.env.EMAIL_HOST ??= 'smtp.example.test';
  process.env.EMAIL_PORT ??= '465';
});
// Stand-in Prisma: /health's SELECT 1 answers unless a test says otherwise;
// every model method resolves to null. Nothing touches a real database.
const { prismaMock } = vi.hoisted(() => {
  const model = () => new Proxy({}, { get: () => vi.fn(async () => null) });
  const prismaMock = new Proxy(
    { $queryRaw: vi.fn(async () => [{ '?column?': 1 }]) },
    {
      get: (t, prop) => {
        if (typeof prop !== 'string' || prop === 'then') return undefined;
        if (!(prop in t)) t[prop] = model();
        return t[prop];
      },
    },
  );
  return { prismaMock };
});
vi.mock('../src/prisma.js', () => ({ prisma: prismaMock, default: prismaMock }));
// App under test
const { default: app } = await import('../src/server.js');

describe('GET /health (for uptime monitors)', () => {
  it('answers 200 when the database answers, never cached', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, db: 'ok' });
    expect(res.headers['cache-control']).toBe('no-store');
  });

  it('answers 503 when the database fails, without the error text', async () => {
    prismaMock.$queryRaw.mockRejectedValueOnce(new Error("Can't reach database server at db.example:6432"));
    const res = await request(app).get('/health');
    expect(res.status).toBe(503);
    expect(res.body).toEqual({ ok: false, db: 'unreachable' });
  });
});
