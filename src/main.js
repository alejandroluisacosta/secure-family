import { questions } from './content/questions.js';
import { checklist } from './content/checklist.js';
import { games } from './content/games.js';
import {
  answerMessage,
  CLOCK_SECONDS,
  gamesRoute,
  goToStep,
  nextMessage,
  recordProgress,
  startGame,
  tick,
} from './lib/games.js';
import { detectLanguage, t } from './lib/i18n.js';
import { itemStatusFromAnswers } from './lib/scoring.js';
import * as storage from './lib/storage.js';
import { homeView } from './views/home.js';
import { checkupView } from './views/checkup.js';
import { resultView } from './views/result.js';
import { checklistView } from './views/checklist.js';
import { gamesView } from './views/games.js';
import { gameView } from './views/game.js';
import { clockIsLow, clockText } from './views/phone.js';
import { welcomeView } from './views/welcome.js';

const app = document.getElementById('main');

// Saved progress, plus things that only matter during this visit.
let state = storage.load();
// No saved language means a first visit: show the language screen before anything else.
let choosingLanguage = !state.lang;
if (!state.lang) state.lang = detectLanguage(navigator.languages || [navigator.language]);
if (!state.device) state.device = detectDevice(navigator.userAgent);
// play is the game being played: { game, position }.
const session = { open: null, confirmClear: false, play: null };
let lastRouteKey = null;

// A second tap of a double tap must not answer the game step that has just appeared under it.
const NEW_STEP_GUARD_MS = 400;
let newStepAt = -Infinity;

function detectDevice(userAgent = '') {
  if (/android/i.test(userAgent)) return 'android';
  if (/iphone|ipad|ipod/i.test(userAgent)) return 'iphone';
  return null;
}

function persist() {
  storage.save(state);
}

/** '#/checkup/3' → { name: 'checkup', index: 2 }; '#/checklist?open=email' → { name: 'checklist', open: 'email' } */
export function parseRoute(hash) {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?');
  const parts = path.split('/').filter(Boolean);
  const params = new URLSearchParams(query);

  if (parts[0] === 'checkup') {
    const n = Number.parseInt(parts[1], 10);
    const index = Number.isInteger(n) ? Math.min(Math.max(n - 1, 0), questions.length - 1) : 0;
    return { name: 'checkup', index };
  }
  if (parts[0] === 'result') return { name: 'result' };
  if (parts[0] === 'checklist') return { name: 'checklist', open: params.get('open') };
  if (parts[0] === 'games') return gamesRoute(games, parts[1]);
  return { name: 'home' };
}

function go(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

/** newStep: a game moved to another step, so treat it like arriving at a new screen. */
function render({ newStep = false } = {}) {
  if (choosingLanguage) {
    app.innerHTML = welcomeView();
    document.documentElement.lang = 'en';
    document.title = 'Secure Family';
    app.querySelector('h1')?.focus({ preventScroll: true });
    return;
  }

  const route = parseRoute(location.hash);
  const ctx = {
    state: { ...state, open: session.open, confirmClear: session.confirmClear },
    lang: state.lang,
    t: (key, vars) => t(state.lang, key, vars),
  };

  // A link like #/checklist?open=email opens that step once, then tidies the address.
  let scrollToItem = null;
  if (route.name === 'checklist' && route.open && checklist.some((item) => item.id === route.open)) {
    session.open = route.open;
    ctx.state.open = route.open;
    scrollToItem = route.open;
    history.replaceState(null, '', '#/checklist');
  }

  let routeKey = route.name;
  if (route.name === 'checkup') routeKey = `checkup-${route.index}`;
  if (route.name === 'game') routeKey = `game-${route.game.id}`;

  // Opening a game always starts it from the beginning.
  if (route.name !== 'game') session.play = null;
  else if (routeKey !== lastRouteKey) session.play = { game: route.game, position: startGame(route.game) };

  const focusedKey = document.activeElement?.dataset?.key;

  // Entering the check-up from another screen plays a short intro; moving between questions doesn't.
  const comingFrom = lastRouteKey;
  const intro = route.name === 'checkup' && comingFrom !== null && !String(comingFrom).startsWith('checkup');

  let html;
  if (route.name === 'checkup') html = checkupView(ctx, route.index, { intro });
  else if (route.name === 'result') html = resultView(ctx);
  else if (route.name === 'checklist') html = checklistView(ctx);
  else if (route.name === 'games') html = gamesView(ctx);
  else if (route.name === 'game') html = gameView(ctx, route.game, session.play.position);
  else html = homeView(ctx);

  app.classList.toggle('app--wide', route.name === 'games' || route.name === 'game');
  app.innerHTML = html;
  document.documentElement.lang = state.lang;
  document.title = state.lang === 'es' ? 'Secure Family · Protege a tu familia' : 'Secure Family · Keep your family safe';
  document.querySelector('.skip-link').textContent = t(state.lang, 'skip');

  if (routeKey !== lastRouteKey) session.confirmClear = false;
  const routeChanged = lastRouteKey !== null && routeKey !== lastRouteKey;
  const firstRender = lastRouteKey === null;
  lastRouteKey = routeKey;
  if (routeChanged || newStep) newStepAt = performance.now();
  app.classList.toggle('is-redraw', !firstRender && !routeChanged && !newStep);

  if (scrollToItem) {
    const el = document.getElementById(`item-${scrollToItem}`);
    el?.scrollIntoView({ block: 'start' });
    el?.querySelector('.item__toggle')?.focus({ preventScroll: true });
  } else if (routeChanged || newStep) {
    window.scrollTo(0, 0);
    app.querySelector('h1[tabindex="-1"]')?.focus({ preventScroll: true });
  } else if (!firstRender && focusedKey) {
    app.querySelector(`[data-key="${CSS.escape(focusedKey)}"]`)?.focus({ preventScroll: true });
  }
}

/** Shows another point of the current game and saves what it completes. */
function showPosition(position) {
  const { game } = session.play;
  session.play = { game, position };
  state.games = recordProgress(state.games, game, position);
  persist();
  render({ newStep: true });
}

function openBrandNote() {
  return app.querySelector('.brand-note:not([hidden])');
}

function closeBrandNote({ returnFocus = false } = {}) {
  const note = openBrandNote();
  if (!note) return;
  note.hidden = true;
  const name = app.querySelector('.brand-name');
  name?.setAttribute('aria-expanded', 'false');
  if (returnFocus) name?.focus({ preventScroll: true });
}

/** One second of the scammer's clock. Only the clock's own text changes, so focus stays put. */
function clockTick() {
  if (!session.play) return;
  const { game, position } = session.play;
  const next = tick(game, position, {
    paused: document.hidden || openBrandNote() !== null,
    noClock: state.games.noClock,
  });
  if (next === position) return;
  if (next.step !== position.step) {
    showPosition(next);
    return;
  }
  session.play = { game, position: next };
  app.querySelector('.clock').classList.toggle('clock--low', clockIsLow(next.seconds));
  app.querySelector('.clock__time').textContent = clockText(next.seconds);
}

const actions = {
  'choose-lang'(el) {
    state.lang = el.dataset.lang === 'es' ? 'es' : 'en';
    choosingLanguage = false;
    persist();
    lastRouteKey = 'welcome'; // so the first real screen moves focus to its heading
    render();
  },

  lang(el) {
    state.lang = el.dataset.lang === 'es' ? 'es' : 'en';
    persist();
    render();
  },

  answer(el) {
    const question = questions.find((q) => q.id === el.dataset.question);
    if (!question) return;
    state.answers[question.id] = el.dataset.value;

    // The answer also ticks or unticks the matching checklist step.
    const status = itemStatusFromAnswers(questions, state.answers, question.item);
    if (status !== undefined) state.done[question.item] = status;
    persist();

    const index = questions.indexOf(question);
    go(index + 1 < questions.length ? `#/checkup/${index + 2}` : '#/result');
  },

  restart() {
    state.answers = {};
    persist();
    go('#/checkup/1');
  },

  'toggle-done'(el) {
    const id = el.dataset.id;
    state.done[id] = !(state.done[id] === true);
    persist();
    render();
  },

  'toggle-open'(el) {
    const id = el.dataset.id;
    session.open = session.open === id ? null : id;
    render();
  },

  tab(el) {
    const { id, tab } = el.dataset;
    state.tabs[id] = tab;
    if (tab === 'iphone' || tab === 'android') state.device = tab;
    persist();
    render();
  },

  'game-step'(el) {
    showPosition(goToStep(session.play.game, session.play.position, el.dataset.target));
  },

  'restart-game'() {
    showPosition(startGame(session.play.game));
  },

  // Replaces the address, so the back button still goes to the games page.
  'next-game'(el) {
    location.replace(`#/games/${el.dataset.slug}`);
  },

  'practice-answer'(el) {
    showPosition(answerMessage(session.play.position, el.dataset.scam === 'true'));
  },

  'practice-next'() {
    showPosition(nextMessage(session.play.game, session.play.position));
  },

  'toggle-clock'() {
    state.games.noClock = !state.games.noClock;
    session.play.position = { ...session.play.position, seconds: CLOCK_SECONDS };
    persist();
    render();
  },

  'brand-note'(el) {
    if (openBrandNote()) {
      closeBrandNote();
      return;
    }
    const note = app.querySelector('.brand-note');
    const wrapperTop = note.parentElement.getBoundingClientRect().top;
    note.style.top = `${el.getBoundingClientRect().bottom - wrapperTop + 8}px`;
    note.hidden = false;
    el.setAttribute('aria-expanded', 'true');
    note.querySelector('button').focus({ preventScroll: true });
  },

  'close-brand-note'() {
    closeBrandNote({ returnFocus: true });
  },

  // Two taps instead of a browser dialog: clearer for everyone, and dialogs are blocked in some embeds.
  clear() {
    if (!session.confirmClear) {
      session.confirmClear = true;
      render();
      return;
    }
    session.confirmClear = false;
    storage.clear();
    const lang = state.lang;
    state = storage.emptyState();
    state.lang = lang;
    state.device = detectDevice(navigator.userAgent);
    session.open = null;
    go('#/');
  },

  'cancel-clear'() {
    session.confirmClear = false;
    render();
  },
};

/**
 * Covers the whole screen, because a new step also scrolls to the top.
 * detail is 0 for the keyboard, which can't double tap: focus has already moved to the new heading.
 */
function isDoubleTap(event) {
  return event.detail > 0
    && session.play !== null
    && performance.now() - newStepAt < NEW_STEP_GUARD_MS;
}

// Without this, the second tap would also take the focus away from the new heading.
app.addEventListener('mousedown', (event) => {
  if (isDoubleTap(event)) event.preventDefault();
});

app.addEventListener('click', (event) => {
  if (isDoubleTap(event)) {
    event.preventDefault();
    return;
  }
  const el = event.target.closest('[data-action]');
  if (!el || !app.contains(el)) return;
  actions[el.dataset.action]?.(el);
});

// The address holds the route, so the skip link moves focus itself instead of changing it.
document.querySelector('.skip-link').addEventListener('click', (event) => {
  event.preventDefault();
  (app.querySelector('h1') ?? app).focus();
});

// The note about the invented network also closes with Escape or a tap anywhere else.
document.addEventListener('click', (event) => {
  if (!event.target.closest('.brand-note, .brand-name')) closeBrandNote();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeBrandNote({ returnFocus: true });
});

setInterval(clockTick, 1000);

window.addEventListener('hashchange', () => render());
render();
