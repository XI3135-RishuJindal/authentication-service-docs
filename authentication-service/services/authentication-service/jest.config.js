'use strict';

module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.js'],
  // Increase timeout for bcrypt operations
  testTimeout: 15000,
};
