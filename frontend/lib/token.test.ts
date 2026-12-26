import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isAlive, readToken } from './token.ts';

const token = (claims: object) => `h.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.s`;
const now = 1_000_000_000;

test('reads the username, also with accents', () => {
  assert.equal(readToken(token({ exp: 1, username: 'jesús' }))?.username, 'jesús');
});

test('is alive until 30 seconds before it expires', () => {
  assert.equal(isAlive(token({ exp: now / 1000 + 31 }), now), true);
  assert.equal(isAlive(token({ exp: now / 1000 + 30 }), now), false);
  assert.equal(isAlive(token({ exp: now / 1000 - 1 }), now), false);
});

test('something that is not a token is not alive', () => {
  for (const wrong of [undefined, '', 'hello', 'a.b.c']) assert.equal(isAlive(wrong), false);
});
