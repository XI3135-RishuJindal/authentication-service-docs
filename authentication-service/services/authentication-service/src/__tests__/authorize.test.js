/**
 * Integration tests for POST /authorize
 *
 * These tests stub the DB and crypto layers so they run without a live
 * PostgreSQL instance.
 */
'use strict';

jest.mock('../db/userRepository');
jest.mock('../db/auditRepository');
jest.mock('../utils/password');
jest.mock('../utils/token');

const request = require('supertest');
const app = require('../app');

const userRepo = require('../db/userRepository');
const auditRepo = require('../db/auditRepository');
const password = require('../utils/password');
const token = require('../utils/token');

// Silence logger output during tests
jest.mock('../logger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
  auditRepo.logEvent.mockResolvedValue(undefined);
});

describe('POST /authorize', () => {
  describe('input validation', () => {
    it('returns 400 when username is missing', async () => {
      const res = await request(app).post('/authorize').send({ password: 'secret' });
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/username/i);
    });

    it('returns 400 when password is missing', async () => {
      const res = await request(app).post('/authorize').send({ username: 'alice' });
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/password/i);
    });

    it('returns 400 when body is empty', async () => {
      const res = await request(app).post('/authorize').send({});
      expect(res.status).toBe(400);
    });
  });

  describe('authentication failure', () => {
    it('returns 401 when user does not exist', async () => {
      userRepo.findByUsername.mockResolvedValue(null);

      const res = await request(app)
        .post('/authorize')
        .send({ username: 'ghost', password: 'any' });

      expect(res.status).toBe(401);
      expect(res.body.error).toMatch(/invalid username or password/i);
      expect(auditRepo.logEvent).toHaveBeenCalledWith(
        expect.objectContaining({ event: 'LOGIN_FAILURE', success: false })
      );
    });

    it('returns 401 when password is wrong', async () => {
      userRepo.findByUsername.mockResolvedValue({
        id: 'uuid-1',
        username: 'alice',
        password_hash: '$2b$12$hash',
      });
      password.verifyPassword.mockResolvedValue(false);

      const res = await request(app)
        .post('/authorize')
        .send({ username: 'alice', password: 'wrongpass' });

      expect(res.status).toBe(401);
      expect(res.body.error).toMatch(/invalid username or password/i);
      expect(auditRepo.logEvent).toHaveBeenCalledWith(
        expect.objectContaining({ event: 'LOGIN_FAILURE', success: false })
      );
    });
  });

  describe('authentication success', () => {
    it('returns 200 with a JWT token on valid credentials', async () => {
      userRepo.findByUsername.mockResolvedValue({
        id: 'uuid-1',
        username: 'alice',
        password_hash: '$2b$12$hash',
      });
      password.verifyPassword.mockResolvedValue(true);
      token.generateToken.mockReturnValue('signed.jwt.token');

      const res = await request(app)
        .post('/authorize')
        .send({ username: 'alice', password: 'correct' });

      expect(res.status).toBe(200);
      expect(res.body.token).toBe('signed.jwt.token');
      expect(token.generateToken).toHaveBeenCalledWith({
        userId: 'uuid-1',
        username: 'alice',
      });
      expect(auditRepo.logEvent).toHaveBeenCalledWith(
        expect.objectContaining({ event: 'LOGIN_SUCCESS', success: true })
      );
    });
  });
});

describe('GET /health', () => {
  it('returns 200 with status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.serviceId).toBe('S-01');
  });
});
