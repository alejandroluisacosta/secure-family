import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyState, sanitize } from '../src/lib/storage.js';

test('sanitize returns an empty state for junk', () => {
  assert.deepEqual(sanitize(null), emptyState());
  assert.deepEqual(sanitize('hello'), emptyState());
  assert.deepEqual(sanitize([1, 2]), emptyState());
});

test('sanitize keeps only valid values', () => {
  const state = sanitize({
    lang: 'fr',
    device: 'android',
    answers: { q1: 'yes', q2: 'maybe', q3: 'unsure' },
    done: { email: true, lock: 'yes' },
    tabs: { email: 'gmail', lock: 42 },
    extra: '<script>',
  });
  assert.equal(state.lang, null);
  assert.equal(state.device, 'android');
  assert.deepEqual(state.answers, { q1: 'yes', q3: 'unsure' });
  assert.deepEqual(state.done, { email: true });
  assert.deepEqual(state.tabs, { email: 'gmail' });
  assert.equal('extra' in state, false);
});

test('sanitize keeps valid game progress and drops junk', () => {
  const { games } = sanitize({
    games: {
      played: { charge: true, account: 'yes' },
      practice: { charge: 0, account: 5, a: 6, b: -1, c: 2.5, d: '3' },
      noClock: true,
      extra: 1,
    },
  });
  assert.deepEqual(games, { played: { charge: true }, practice: { charge: 0, account: 5 }, noClock: true });
  assert.deepEqual(sanitize({ games: { played: [true], practice: 'x', noClock: 'yes' } }).games, emptyState().games);
});

test('progress saved before the games existed is kept', () => {
  const saved = { lang: 'es', answers: { q1: 'yes' }, done: { email: true }, tabs: { email: 'gmail' }, device: 'iphone' };
  assert.deepEqual(sanitize(saved), { ...saved, games: emptyState().games });
});
