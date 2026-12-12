const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const { connectTestDB, clearTestDB, closeTestDB } = require('./helpers/db');

const asha = { name: 'Asha Rao', email: 'asha@example.com', password: 'password123' };

const login = (body) => request(app).post('/api/auth/login').send(body);

describe('POST /api/auth/login', () => {
  beforeAll(connectTestDB);

  // Every test starts with Asha already registered
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send(asha);
  });

  afterEach(clearTestDB);
  afterAll(closeTestDB);

  it('returns 200 with the public user and a token for correct credentials', async () => {
    const response = await login({ email: asha.email, password: asha.password });

    expect(response.status).toBe(200);
    expect(response.body.user).toEqual({
      id: expect.any(String),
      name: 'Asha Rao',
      email: 'asha@example.com',
      role: 'user',
    });

    const payload = jwt.verify(response.body.token, process.env.JWT_SECRET);
    expect(payload.sub).toBe(response.body.user.id);
  });

  it('accepts the email in any letter case and with surrounding spaces', async () => {
    const response = await login({ email: '  ASHA@Example.com ', password: asha.password });

    expect(response.status).toBe(200);
  });

  it('returns 401 for a wrong password', async () => {
    const response = await login({ email: asha.email, password: 'wrong-password' });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: { message: 'Invalid email or password' } });
  });

  it('returns the same 401 for an email that does not exist', async () => {
    const response = await login({ email: 'nobody@example.com', password: asha.password });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: { message: 'Invalid email or password' } });
  });

  it('returns 400 when email or password is missing', async () => {
    const response = await login({});

    expect(response.status).toBe(400);
    expect(response.body.error.details).toEqual([
      { field: 'email', message: 'Email is required' },
      { field: 'password', message: 'Password is required' },
    ]);
  });
});