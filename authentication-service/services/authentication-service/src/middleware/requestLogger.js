/**
 * HTTP request / response logger middleware.
 * Spec ref: "Establish logging for authentication events."
 */
'use strict';

const logger = require('../logger');

function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    logger.info('http_request', {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: Date.now() - start,
      ip: req.ip,
    });
  });
  next();
}

module.exports = requestLogger;
