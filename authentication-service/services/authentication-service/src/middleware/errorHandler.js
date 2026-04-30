/**
 * Centralised Express error handler.
 */
'use strict';

const logger = require('../logger');

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || err.status || 500;
  logger.error('unhandled_error', { message: err.message, stack: err.stack, statusCode });

  res.status(statusCode).json({
    error: statusCode >= 500 ? 'Internal server error' : err.message,
  });
}

module.exports = errorHandler;
