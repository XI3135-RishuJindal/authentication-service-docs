/**
 * Express application factory.
 * Separated from index.js to allow easy testing without binding a port.
 *
 * Spec ref: Authentication Service – S-01
 *   org_id=95bd4e80-e002-4fe5-ab71-fa85aad9fec8
 *   project_id=2f4f7a99-7acb-4b12-9a3e-cca9177ad87b
 */
'use strict';

require('dotenv').config();
const express = require('express');

const httpsEnforce = require('./middleware/httpsEnforce');
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const authorizeRouter = require('./routes/authorize');

const app = express();

// ── Security / transport ──────────────────────────────────────────────────────
app.set('trust proxy', 1); // Trust first proxy (required for x-forwarded-proto)
app.use(httpsEnforce);     // Redirect HTTP → HTTPS when ENFORCE_HTTPS=true

// ── Parsing ───────────────────────────────────────────────────────────────────
app.use(express.json());

// ── Observability ─────────────────────────────────────────────────────────────
app.use(requestLogger);

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/', authorizeRouter);

// ── Health check (liveness probe) ─────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok', serviceId: 'S-01' }));

// ── Error handling ────────────────────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
