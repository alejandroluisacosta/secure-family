import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comingSoon, games } from '../src/content/games.js';
import {
  answerMessage,
  CLOCK_SECONDS,
  gamesRoute,
  goToStep,
  lessonStep,
  moralButtons,
  nextMessage,
  practiceScore,
  recordProgress,
  startGame,
  tick,
} from '../src/lib/games.js';
import { t } from '../src/lib/i18n.js';
import { gameView } from '../src/views/game.js';
import { SCREEN_NAMES } from '../src/views/phone.js';

const noProgress = { played: {}, practice: {}, noClock: false };

/** Where each step can lead: its choices, and the timeout when it has a clock. */
function targets(game, id) {
  const step = game.steps[id];
  return [...(step.choices ?? []).map((choice) => choice.target), ...(step.clock ? [game.timeout] : [])];
}

function reachableFrom(game, start) {
  const seen = new Set([start]);
  for (const id of seen) targets(game, id).forEach((target) => seen.add(target));
  return seen;
}

/* Content */

test('games can be told apart by id and slug', () => {
  for (const key of ['id', 'slug']) {
    assert.equal(new Set(games.map((game) => game[key])).size, games.length, key);
  }
});

test('no story has a dead end, a missing step or a step nobody can reach', () => {
  for (const game of games) {
    const ids = Object.keys(game.steps);
    for (const id of ids) {
      const step = game.steps[id];
      const name = `${game.id}/${id}`;
      assert.equal(lessonStep(id), undefined, `${name} hides a lesson step`);
      assert.ok(SCREEN_NAMES.includes(step.screen), `${name} screen`);
      assert.notEqual(Boolean(step.ending), Boolean(step.choices?.length), `${name} needs choices or an ending`);
      if (step.ending) assert.ok(['safe', 'unsafe'].includes(step.ending), `${name} ending`);
      for (const target of targets(game, id)) assert.ok(game.steps[target], `${name} → ${target}`);
    }
    assert.deepEqual([...reachableFrom(game, game.first)].sort(), ids.sort(), `${game.id} reachable steps`);
    for (const id of ids) {
      assert.ok([...reachableFrom(game, id)].some((other) => game.steps[other].ending), `${game.id}/${id} never ends`);
    }
  }
});

test('running out of time is always a safe ending', () => {
  for (const game of games) {
    if (!Object.values(game.steps).some((step) => step.clock)) continue;
    assert.equal(game.steps[game.timeout]?.ending, 'safe', game.id);
  }
});

test('every game text is written in both languages', () => {
  const check = (value, path) => {
    if (Array.isArray(value)) value.forEach((item, i) => check(item, `${path}[${i}]`));
    else if (value && typeof value === 'object') {
      if ('en' in value || 'es' in value) {
        for (const lang of ['en', 'es']) {
          const texts = [value[lang]].flat();
          assert.ok(texts.length > 0 && texts.every((text) => typeof text === 'string' && text !== ''), `${path}.${lang}`);
        }
      } else Object.entries(value).forEach(([key, item]) => check(item, `${path}.${key}`));
    }
  };
  games.forEach((game) => check(game, game.id));
  check(comingSoon, 'comingSoon');
});

test('steps have all their text, and an ending also has its tag', () => {
  for (const game of games) {
    for (const [id, step] of Object.entries(game.steps)) {
      assert.ok(step.title && step.text.length > 0, `${game.id}/${id}`);
      if (step.ending) assert.ok(step.tag, `${game.id}/${id} tag`);
      for (const { label } of step.choices ?? []) assert.ok(label, `${game.id}/${id} choice label`);
    }
  }
});

test('each practice has 5 messages, with scams and genuine ones', () => {
  for (const { id, messages } of games) {
    assert.equal(messages.length, 5, id);
    assert.ok(messages.some((message) => message.scam === true), id);
    assert.ok(messages.some((message) => message.scam === false), id);
  }
});

test('the drawn message only leads to its own choices and marks every warning sign', () => {
  const collect = (value, key) => {
    if (value === null || typeof value !== 'object') return [];
    return [...(key in value ? [value[key]] : []), ...Object.values(value).flatMap((item) => collect(item, key))];
  };
  for (const game of games) {
    const choices = game.steps[game.first].choices.map((choice) => choice.target);
    for (const target of collect(game.phone, 'target')) {
      assert.ok(choices.includes(target), `${game.id} phone → ${target}`);
    }
    assert.deepEqual(collect(game.phone, 'sign').sort(), game.signs.map((_, i) => i + 1), `${game.id} signs`);
  }
});

test('every screen of every game can be drawn in both languages, with no text missing', () => {
  const finished = (game) => ({ ...noProgress, practice: { [game.id]: 3 } });
  for (const game of games) {
    const start = startGame(game);
    const positions = [
      ...[...Object.keys(game.steps), 'todo', 'signs', 'moral'].map((step) => ({ ...start, step })),
      { ...start, step: 'score', answers: game.messages.map((message) => message.scam) },
      { ...start, step: 'score', answers: game.messages.map((message) => !message.scam) },
      ...game.messages.flatMap((_, message) => {
        const question = { ...start, step: 'practice', message };
        return [question, answerMessage(question, true), answerMessage(question, false)];
      }),
    ];
    for (const lang of ['en', 'es']) {
      for (const saved of [noProgress, finished(game), { ...noProgress, noClock: true }]) {
        const translate = (key, vars) => {
          const text = t(lang, key, vars);
          assert.notEqual(text, key, `interface text ${key}`);
          return text;
        };
        const ctx = { state: { games: saved }, lang, t: translate };
        for (const position of positions) {
          const name = `${game.id}/${position.step} ${lang}`;
          const html = gameView(ctx, game, position);
          assert.ok(!html.includes('undefined'), `${name} shows "undefined"`);
          assert.doesNotMatch(html, /<(h1|p|strong|button|a|li|div)\b[^>]*>\s*<\/\1>/, `${name} has an empty text`);
        }
      }
    }
  }
});

/* Routes and moving through a game */

test('known slugs open their game and unknown ones the games page', () => {
  assert.equal(gamesRoute(games, 'fake-charge').game.id, 'charge');
  assert.equal(gamesRoute(games, 'account-closing').game.id, 'account');
  assert.deepEqual(gamesRoute(games, undefined), { name: 'games' });
  assert.deepEqual(gamesRoute(games, 'free-money'), { name: 'games' });
});

const messages = [{ scam: true }, { scam: false }];
const game = {
  id: 'a',
  first: 'start',
  timeout: 'late',
  steps: { start: { choices: [{ target: 'rush' }] }, rush: { clock: true }, late: { ending: 'safe' } },
  messages,
};

test('a new step starts with a full clock, and an unknown one is ignored', () => {
  const position = { ...startGame(game), seconds: 4 };
  assert.equal(goToStep(game, position, 'rush').step, 'rush');
  assert.equal(goToStep(game, position, 'rush').seconds, CLOCK_SECONDS);
  assert.equal(goToStep(game, position, 'nowhere'), position);
});

test('the practice goes through every message, scores it and can start over', () => {
  let position = goToStep(game, startGame(game), 'practice');
  position = nextMessage(game, answerMessage(position, true));
  assert.equal(position.message, 1);
  position = nextMessage(game, answerMessage(position, true));
  assert.equal(position.step, 'score');
  assert.equal(practiceScore(messages, position.answers), 1);
  assert.deepEqual(goToStep(game, position, 'practice').answers, []);
});

test('the score saves the best practice, and the moral marks the game as played', () => {
  const score = (answers) => ({ ...startGame(game), step: 'score', answers });
  const first = recordProgress(noProgress, game, score([true, false]));
  assert.deepEqual(first, { played: {}, practice: { a: 2 }, noClock: false });
  assert.equal(recordProgress(first, game, score([false, true])).practice.a, 2);
  assert.equal(recordProgress(noProgress, game, score([false, true])).practice.a, 0, 'none right still finishes it');
  assert.deepEqual(recordProgress(noProgress, game, { step: 'moral' }).played, { a: true });
  assert.equal(recordProgress(noProgress, game, { step: 'signs' }), noProgress);
});

test('the clock counts down, pauses, and ends in the safe ending', () => {
  const position = { ...startGame(game), step: 'rush' };
  assert.equal(tick(game, position).seconds, CLOCK_SECONDS - 1);
  assert.equal(tick(game, position, { paused: true }), position);
  assert.equal(tick(game, position, { noClock: true }), position);

  let running = position;
  for (let i = 1; i < CLOCK_SECONDS; i += 1) running = tick(game, running);
  assert.equal(running.step, 'rush');
  running = tick(game, running);
  assert.equal(running.step, 'late');
  assert.equal(tick(game, running), running, 'no clock on an ending');
});

/* The buttons under the moral */

test('the moral offers the practice first until it is finished, then the next unplayed game', () => {
  const [a, b, c] = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  const list = [a, b, c];
  const buttons = (current, played, practice = {}) => moralButtons(list, current, { played, practice });

  assert.deepEqual(buttons(a, { a: true }), [{ type: 'practice' }, { type: 'game', game: b }]);
  assert.deepEqual(buttons(a, { a: true }, { a: 0 }), [{ type: 'game', game: b }, { type: 'repeat' }]);
  assert.deepEqual(buttons(b, { b: true, c: true }, { b: 5 }), [{ type: 'game', game: a }, { type: 'repeat' }]);

  const all = { a: true, b: true, c: true };
  assert.deepEqual(buttons(a, all, { a: 3 }), [{ type: 'all-games' }, { type: 'repeat' }]);
  assert.deepEqual(buttons(a, all), [{ type: 'practice' }, { type: 'all-games' }]);
});
