/**
 * Centralised Winston logger.
 * Spec ref: "Establish logging for authentication events."
 */
'use strict';

const { createLogger, format, transports } = require('winston');

const logger = createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),
    format.json()
  ),
  defaultMeta: {
    service: 'authentication-service',
    serviceId: 'S-01',
  },
  transports: [
    new transports.Console(),
    // TODO: add file / external transport (e.g. CloudWatch, Datadog) for production
  ],
});

module.exports = logger;
