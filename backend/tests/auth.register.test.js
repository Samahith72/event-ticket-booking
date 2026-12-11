const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const app = require('../src/app');
const { connectTestDB, clearTestDB, closeTestDB } = require('./helpers/db');

const validUser = { name: 'Asha Rao', email: 'asha@example.com', password: 'password123' };

const register = (body) => request(app).post('/api/auth/register').send(body);

describe('POST /api/auth/register', () => {
  beforeAll(connectTestDB);
  afterEach(clearTestDB);
  afterAll(closeTestDB);

  it('creates the user and returns 201 with the public user and a token', async () => {
    const response = await register(validUser);

    expect(response.status).toBe(201);
    expect(response.body.user).toEqual({
      id: expect.any(String),
      name: 'Asha Rao',
      email: 'asha@example.com',
      role: 'user',
    });

    const payload = jwt.verify(response.body.token, process.env.JWT_SECRET);
    expect(payload).toMatchObject({ sub: response.body.user.id, role: 'user' });
  });

  it('stores a hashed password, never the plain text', async () => {
    await register(validUser);

    const saved = await mongoose.connection.collection('users').findOne({ email: validUser.email });
    expect(saved.passwordHash).toBeDefined();
    expect(saved.passwordHash).not.toBe(validUser.password);
    expect(saved.password).toBeUndefined();
  });

  it('rejects a second account with the same email (409)', async () => {
    await register(validUser);

    const response = await register({ ...validUser, name: 'Someone Else' });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      error: { message: 'An account with this email already exists' },
    });
  });

  it('returns 400 with a message for every missing field', async () => {
    const response = await register({});

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe('Validation failed');
    expect(response.body.error.details).toEqual([
      { field: 'name', message: 'Name is required' },
      { field: 'email', message: 'Email is required' },
      { field: 'password', message: 'Password is required' },
    ]);
  });

  it('returns 400 for an invalid email, short name and short password', async () => {
    const response = await register({ name: 'A', email: 'not-an-email', password: 'short' });

    expect(response.status).toBe(400);
    expect(response.body.error.details).toEqual([
      { field: 'name', message: 'Name must be at least 2 characters' },
      { field: 'email', message: 'Email must be a valid email address' },
      { field: 'password', message: 'Password must be at least 8 characters' },
    ]);
  });

  it('rejects MongoDB operators sent instead of text (NoSQL injection)', async () => {
    const response = await register({ ...validUser, email: { $ne: null } });

    expect(response.status).toBe(400);
  });

  it('never lets a user make themselves admin on sign-up', async () => {
    const response = await register({ ...validUser, role: 'admin' });

    expect(response.status).toBe(201);
    expect(response.body.user.role).toBe('user');
  });
});