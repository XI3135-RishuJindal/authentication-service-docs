/**
 * Unit tests for password hashing utilities.
 */
'use strict';

const { hashPassword, verifyPassword } = require('../utils/password');

describe('hashPassword', () => {
  it('returns a bcrypt hash string', async () => {
    const hash = await hashPassword('mySecret');
    expect(typeof hash).toBe('string');
    expect(hash).toMatch(/^\$2b\$/);
  });

  it('produces different hashes for the same input (salt)', async () => {
    const h1 = await hashPassword('same');
    const h2 = await hashPassword('same');
    expect(h1).not.toBe(h2);
  });
});

describe('verifyPassword', () => {
  it('returns true for a matching password', async () => {
    const hash = await hashPassword('correct');
    expect(await verifyPassword('correct', hash)).toBe(true);
  });

  it('returns false for a non-matching password', async () => {
    const hash = await hashPassword('correct');
    expect(await verifyPassword('wrong', hash)).toBe(false);
  });
});
