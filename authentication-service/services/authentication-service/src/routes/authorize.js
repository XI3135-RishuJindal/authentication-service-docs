/**
 * POST /authorize
 *
 * Spec ref:
 *   - "Provide a RESTful API for user authentication, using JWT."
 *   - "If the credentials are valid, the service issues a JWT and grants access."
 *   - "Refine user feedback for unsuccessful login attempts."
 *   - API: POST /authorize – Inputs: JSON { username, password } – Outputs: JWT token
 */
'use strict';

const { Router } = require('express');
const { findByUsername } = require('../db/userRepository');
const { logEvent } = require('../db/auditRepository');
const { verifyPassword } = require('../utils/password');
const { generateToken } = require('../utils/token');
const logger = require('../logger');

const router = Router();

/**
 * Validate that the request body contains non-empty username and password strings.
 */
function validateBody(body) {
  const { username, password } = body || {};
  if (typeof username !== 'string' || username.trim() === '') {
    return 'username is required.';
  }
  if (typeof password !== 'string' || password === '') {
    return 'password is required.';
  }
  return null;
}

/**
 * POST /authorize
 *
 * Request body:
 *   { "username": "alice", "password": "s3cr3t" }
 *
 * Success response 200:
 *   { "token": "<JWT>" }
 *
 * Failure responses:
 *   400 – missing / malformed input
 *   401 – invalid credentials
 */
router.post('/authorize', async (req, res, next) => {
  const ip = req.ip;
  const userAgent = req.headers['user-agent'] || '';

  // --- Input validation ---
  const validationError = validateBody(req.body);
  if (validationError) {
    logger.warn('authorize_validation_error', { ip, detail: validationError });
    return res.status(400).json({ error: validationError });
  }

  const { username, password } = req.body;

  try {
    // --- Look up user ---
    const user = await findByUsername(username.trim());

    if (!user) {
      // User not found – return generic message to avoid username enumeration
      logger.warn('authorize_failure', { ip, username, reason: 'user_not_found' });
      await logEvent({
        event: 'LOGIN_FAILURE',
        username,
        ipAddress: ip,
        userAgent,
        success: false,
        detail: 'user_not_found',
      });
      return res.status(401).json({
        error: 'Invalid username or password. Please check your credentials and try again.',
      });
    }

    // --- Verify password ---
    const passwordValid = await verifyPassword(password, user.password_hash);

    if (!passwordValid) {
      logger.warn('authorize_failure', { ip, username, reason: 'wrong_password' });
      await logEvent({
        event: 'LOGIN_FAILURE',
        username,
        ipAddress: ip,
        userAgent,
        success: false,
        detail: 'wrong_password',
      });
      return res.status(401).json({
        error: 'Invalid username or password. Please check your credentials and try again.',
      });
    }

    // --- Issue JWT ---
    const token = generateToken({ userId: user.id, username: user.username });

    logger.info('authorize_success', { ip, username, userId: user.id });
    await logEvent({
      event: 'LOGIN_SUCCESS',
      username,
      ipAddress: ip,
      userAgent,
      success: true,
    });

    return res.status(200).json({ token });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
