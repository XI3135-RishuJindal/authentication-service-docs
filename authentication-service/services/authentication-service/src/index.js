/**
 * Entry point – starts the HTTP server.
 *
 * For TLS termination in production, place a reverse-proxy (nginx / ALB)
 * in front of this service and set ENFORCE_HTTPS=true so the app redirects
 * any plain-HTTP requests it receives directly.
 */
'use strict';

require('dotenv').config();
const app = require('./app');
const logger = require('./logger');

const PORT = parseInt(process.env.PORT || '3000', 10);

const server = app.listen(PORT, () => {
  logger.info('server_started', {
    port: PORT,
    env: process.env.NODE_ENV || 'development',
    serviceId: 'S-01',
    serviceName: 'Authentication Service',
  });
});

// Graceful shutdown
function shutdown(signal) {
  logger.info('server_shutdown', { signal });
  server.close(() => {
    logger.info('server_closed');
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = server; // exported for integration tests
