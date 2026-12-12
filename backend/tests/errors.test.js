const request = require('supertest');
const app = require('../src/app');

describe('error handling', () => {
  it('returns 404 JSON for unknown routes', async () => {
    const response = await request(app).get('/api/does-not-exist');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: { message: 'Route not found: GET /api/does-not-exist' },
    });
  });

  it('returns 400 JSON when the request body is not valid JSON', async () => {
    const response = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{"broken"');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: { message: 'Request body is not valid JSON' } });
  });
});