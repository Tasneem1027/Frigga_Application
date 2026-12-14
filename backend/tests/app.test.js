process.env.JWT_SECRET = 'test-secret';
process.env.CLIENT_URL = 'http://localhost:5173';
const request = require('supertest');
const app = require('../app');

describe('CivicTrack API', () => {
  test('health endpoint responds successfully', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
  test('complaint endpoint requires authentication', async () => {
    const response = await request(app).get('/api/complaints');
    expect(response.status).toBe(401);
  });
  test('admin endpoint requires authentication', async () => {
    const response = await request(app).get('/api/admin/dashboard');
    expect(response.status).toBe(401);
  });
  test('unknown route returns JSON 404', async () => {
    const response = await request(app).get('/api/not-real');
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });
});
