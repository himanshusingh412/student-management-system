import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hashPassword, isValidPassword, verifyPassword } from '../src/password.js';

test('hashes with a random salt and verifies', async () => {
  const hash = await hashPassword('secret-123');
  assert.notEqual(hash, await hashPassword('secret-123'));
  assert.equal(await verifyPassword('secret-123', hash), true);
  assert.equal(await verifyPassword('secret-124', hash), false);
  assert.equal(await verifyPassword('secret-123', undefined), false);
});

test('requires at least 8 characters', () => {
  assert.equal(isValidPassword('1234567'), false);
  assert.equal(isValidPassword('12345678'), true);
  assert.equal(isValidPassword({ length: 10 }), false);
});
