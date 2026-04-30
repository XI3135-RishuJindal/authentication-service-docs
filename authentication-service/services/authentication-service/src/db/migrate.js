/**
 * Database migration – creates the `users` table.
 * Spec ref: Data Model – User { id, username, password_hash, created_at }
 *
 * Run with: npm run migrate
 */
'use strict';

require('dotenv').config();
const pool = require('./pool');

const CREATE_USERS_TABLE = `
  CREATE EXTENSION IF NOT EXISTS "pgcrypto";

  CREATE TABLE IF NOT EXISTS users (
    id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    username      VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT         NOT NULL,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  );

  CREATE INDEX IF NOT EXISTS idx_users_username ON users (username);
`;

const CREATE_AUDIT_LOGS_TABLE = `
  CREATE TABLE IF NOT EXISTS auth_audit_logs (
    id          BIGSERIAL    PRIMARY KEY,
    event       VARCHAR(64)  NOT NULL,
    username    VARCHAR(255),
    ip_address  VARCHAR(64),
    user_agent  TEXT,
    success     BOOLEAN      NOT NULL,
    detail      TEXT,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  );
`;

async function migrate() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(CREATE_USERS_TABLE);
    await client.query(CREATE_AUDIT_LOGS_TABLE);
    await client.query('COMMIT');
    console.log('[migrate] Tables created / verified successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[migrate] Migration failed:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

migrate();
