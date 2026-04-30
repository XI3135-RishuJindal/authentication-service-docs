/**
 * Audit log repository – persists authentication events.
 * Spec ref: "Monitor authentication events and maintain audit logs."
 */
'use strict';

const pool = require('./pool');

/**
 * Persist an authentication audit event.
 *
 * @param {Object} params
 * @param {string}  params.event       - e.g. 'LOGIN_SUCCESS' | 'LOGIN_FAILURE'
 * @param {string}  [params.username]
 * @param {string}  [params.ipAddress]
 * @param {string}  [params.userAgent]
 * @param {boolean} params.success
 * @param {string}  [params.detail]    - additional context (error reason, etc.)
 * @returns {Promise<void>}
 */
async function logEvent({ event, username, ipAddress, userAgent, success, detail }) {
  await pool.query(
    `INSERT INTO auth_audit_logs (event, username, ip_address, user_agent, success, detail)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [event, username || null, ipAddress || null, userAgent || null, success, detail || null]
  );
}

module.exports = { logEvent };
