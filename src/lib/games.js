// Pure functions for the practice games: routes, moving through a game, the clock and the score.
// No DOM or storage here, so they are easy to test.

export const CLOCK_SECONDS = 30;
/** The clock turns red for the last seconds. */
export const CLOCK_LOW = 10;

export const LESSON_LENGTH = 4;

/** The lesson after every story. The practice and its score share step 3. */
const LESSON_STEPS = { todo: 1, signs: 2, practice: 3, score: 3, moral: 4 };

/** The route for #/games/<slug>. An unknown slug opens the games page. */
export function gamesRoute(games, slug) {
  const game = games.find((g) => g.slug === slug);
  return game ? { name: 'game', game } : { name: 'games' };
}

/** Where someone is in a game: the step, the seconds left on it, and the practice so far. */
export function startGame(game) {
  return { step: game.first, seconds: CLOCK_SECONDS, message: 0, answers: [] };
}

/** Moves to a story or lesson step with a full clock. An unknown step changes nothing. */
export function goToStep(game, position, target) {
  if (!Object.hasOwn(game.steps, target) && !lessonStep(target)) return position;
  const next = { ...position, step: target, seconds: CLOCK_SECONDS };
  return target === 'practice' ? { ...next, message: 0, answers: [] } : next;
}

/** 1 to 4 for a lesson step, undefined during the story. */
export function lessonStep(step) {
  return Object.hasOwn(LESSON_STEPS, step) ? LESSON_STEPS[step] : undefined;
}

export function hasClock(game, position, noClock) {
  return !noClock && game.steps[position.step]?.clock === true;
}

/** One second of the scammer's clock. Running out leads to the game's safe timeout ending. */
export function tick(game, position, { paused = false, noClock = false } = {}) {
  if (paused || !hasClock(game, position, noClock)) return position;
  if (position.seconds <= 1) return goToStep(game, position, game.timeout);
  return { ...position, seconds: position.seconds - 1 };
}

/** Saves the answer (true means "scam") to the current practice message. */
export function answerMessage(position, saidScam) {
  const answers = [...position.answers];
  answers[position.message] = saidScam;
  return { ...position, answers };
}

/** The next practice message, or the score after the last one. */
export function nextMessage(game, position) {
  if (position.message + 1 >= game.messages.length) return goToStep(game, position, 'score');
  return { ...position, message: position.message + 1 };
}

export function practiceScore(messages, answers) {
  return messages.filter((message, i) => answers[i] === message.scam).length;
}

/** The saved games data after arriving at a step: the score finishes the practice, the moral the game. */
export function recordProgress(saved, game, position) {
  if (position.step === 'score') {
    const best = Math.max(practiceScore(game.messages, position.answers), saved.practice[game.id] ?? 0);
    return { ...saved, practice: { ...saved.practice, [game.id]: best } };
  }
  if (position.step === 'moral') return { ...saved, played: { ...saved.played, [game.id]: true } };
  return saved;
}

export function practiceFinished(saved, game) {
  return saved.practice[game.id] !== undefined;
}

/** The first unplayed game after this one, starting again from the top of the list, or null. */
export function nextGame(games, game, played) {
  const index = games.indexOf(game);
  return [...games.slice(index + 1), ...games.slice(0, index)].find((g) => !played[g.id]) ?? null;
}

/**
 * The buttons under the moral, main one first.
 * Someone who skipped the practice is offered it first; otherwise the next game comes first.
 */
export function moralButtons(games, game, saved) {
  const next = nextGame(games, game, saved.played);
  const onward = next ? { type: 'game', game: next } : { type: 'all-games' };
  return practiceFinished(saved, game) ? [onward, { type: 'repeat' }] : [{ type: 'practice' }, onward];
}
