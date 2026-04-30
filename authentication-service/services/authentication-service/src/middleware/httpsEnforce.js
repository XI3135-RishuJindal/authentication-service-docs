/**
 * HTTPS enforcement middleware.
 * Spec ref: "Enforce HTTPS for all communications."
 *
 * Redirects plain HTTP requests to HTTPS when ENFORCE_HTTPS=true.
 * In production behind a load-balancer the x-forwarded-proto header is used.
 */
'use strict';

function httpsEnforce(req, res, next) {
  if (process.env.ENFORCE_HTTPS !== 'true') return next();

  const proto = req.headers['x-forwarded-proto'] || req.protocol;
  if (proto !== 'https') {
    const httpsUrl = `https://${req.headers.host}${req.originalUrl}`;
    return res.redirect(301, httpsUrl);
  }
  next();
}

module.exports = httpsEnforce;
