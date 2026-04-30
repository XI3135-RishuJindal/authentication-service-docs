/**
 * PostgreSQL connection pool.
 * Spec ref: Authentication Service – Data Store: PostgreSQL
 */
'use strict';

require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'auth_service',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  // Enforce SSL in production environments
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: true } : false,
});

pool.on('error', (err) => {
  // Non-fatal pool errors are logged but do not crash the process
  console.error('[DB] Unexpected pool error', err.message);
});

module.exports = pool;
