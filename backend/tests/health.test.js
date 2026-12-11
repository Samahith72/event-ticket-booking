const request = require('supertest');
const app = require('../src/app');
const { connectTestDB, closeTestDB } = require('./helpers/db');

describe('GET /api/health', () => {
  describe('when the database is not connected', () => {
    it('responds 503 with database down', async () => {
      const response = await request(app).get('/api/health');

      expect(response.status).toBe(503);
      expect(response.body).toEqual({ status: 'error', database: 'down' });
    });
  });

  describe('when the database is connected', () => {
    beforeAll(async () => {
      await connectTestDB();
    });

    afterAll(async () => {
      await closeTestDB();
    });

    it('responds 200 with database up', async () => {
      const response = await request(app).get('/api/health');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ status: 'ok', database: 'up' });
    });
  });
});