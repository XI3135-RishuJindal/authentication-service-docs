/**
 * JWT token generation and verification.
 * Spec ref: "Authenticate user credentials and issue JWT tokens."
 *           "Set up JWT token generation and expiration logic."
 */
'use strict';

require('dotenv').config();
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is not set. Refusing to start.');
}

/**
 * Generate a signed JWT for an authenticated user.
 *
 * @param {Object} payload          - Data to embed in the token.
 * @param {string} payload.userId   - User UUID.
 * @param {string} payload.username
 * @returns {string} Signed JWT string.
 */
function generateToken({ userId, username }) {
  return jwt.sign(
    {
      sub: userId,
      username,
      iat: Math.floor(Date.now() / 1000),
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN, algorithm: 'HS256' }
  );
}

/**
 * Verify and decode a JWT.
 *
 * @param {string} token
 * @returns {Object} Decoded payload.
 * @throws {JsonWebTokenError|TokenExpiredError}
 */
function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
}

module.exports = { generateToken, verifyToken };
