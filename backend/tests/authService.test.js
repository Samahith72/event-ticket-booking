const authService = require('../src/services/authService');
const { connectTestDB, clearTestDB, closeTestDB } = require('./helpers/db');

describe('authService: defence in depth against NoSQL injection', () => {
  beforeAll(connectTestDB);
  afterEach(clearTestDB);
  afterAll(closeTestDB);

  it('never logs in when the email is a MongoDB operator instead of text', async () => {
    await authService.register({
      name: 'Asha Rao',
      email: 'asha@example.com',
      password: 'password123',
    });

    // { $gt: '' } would match every user if it reached MongoDB as an operator
    await expect(
      authService.login({ email: { $gt: '' }, password: 'password123' }),
    ).rejects.toThrow();
  });
});