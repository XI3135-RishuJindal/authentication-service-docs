/**
 * User repository – all DB access for the `users` table.
 * Spec ref: Data Model – User { id, username, password_hash, created_at }
 */
'use strict';

const pool = require('./pool');

/**
 * Find a user record by username.
 * @param {string} username
 * @returns {Promise<Object|null>} user row or null
 */
async function findByUsername(username) {
  const result = await pool.query(
    'SELECT id, username, password_hash, created_at FROM users WHERE username = $1 LIMIT 1',
    [username]
  );
  return result.rows[0] || null;
}

/**
 * Insert a new user record.
 * @param {string} username
 * @param {string} passwordHash  bcrypt hash
 * @returns {Promise<Object>} created user row
 */
async function createUser(username, passwordHash) {
  const result = await pool.query(
    `INSERT INTO users (username, password_hash)
     VALUES ($1, $2)
     RETURNING id, username, created_at`,
    [username, passwordHash]
  );
  return result.rows[0];
}

module.exports = { findByUsername, createUser };
