import { escapeHtml, icon, logo } from '../lib/html.js';
import { pick } from '../lib/i18n.js';
import { LESSON_LENGTH, lessonStep, moralButtons, practiceFinished, practiceScore } from '../lib/games.js';
import { games } from '../content/games.js';
import { phone } from './phone.js';
import { languageToggle } from './shared.js';

/** Drawings for the safe ways to check, by the picture name used in the content. */
const drawing = (shapes) => `<svg class="way__picture" width="58" height="58" viewBox="0 0 58 58" aria-hidden="true" focusable="false">${shapes}</svg>`;
const PHONE_OUTLINE = '<rect x="13" y="2" width="32" height="54" rx="7" fill="#2e1f14"/><rect x="16" y="6" width="26" height="46" rx="4" fill="#fff"/>';
const PICTURES = {
  bankApp: drawing(`${PHONE_OUTLINE}<rect x="20" y="17" width="18" height="18" rx="5" fill="#2f5d73"/><path d="M24 30h10M25 28v-4M29 28v-4M33 28v-4M23.5 23l5.5-3 5.5 3z" stroke="#fff" stroke-width="1.5" fill="none"/>`),
  card: drawing('<rect x="1" y="10" width="56" height="38" rx="6" fill="#2f5d73"/><rect x="1" y="16" width="56" height="8" fill="#1d1b1a"/><rect x="7" y="31" width="34" height="10" rx="3" fill="#ffe08a"/><path d="M11 36h7M21 36h6M30 36h7" stroke="#2e1f14" stroke-width="2.5"/>'),
  socialApp: drawing(`${PHONE_OUTLINE}<rect x="19" y="17" width="20" height="20" rx="6" fill="#a23b5e"/><path d="M29 33l-5.5-5.3a3.3 3.3 0 0 1 5.5-3.7 3.3 3.3 0 0 1 5.5 3.7z" fill="#fff"/>`),
  padlock: drawing('<path d="M18 27v-8a11 11 0 0 1 22 0v8" fill="none" stroke="#2e1f14" stroke-width="5"/><rect x="10" y="26" width="38" height="27" rx="7" fill="#a23b5e"/><circle cx="29" cy="37" r="4" fill="#fff"/><path d="M29 38v8" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'),
};

/** Focus lands on the title, so it also points screen readers to the message on the drawn phone. */
const title = (text) => `<h1 class="game-title" tabindex="-1" aria-describedby="phone-content">${escapeHtml(text)}</h1>`;
const paragraph = (text) => `<p>${escapeHtml(text)}</p>`;
const tag = (text, look = '') => `<span class="tag${look ? ` tag--${look}` : ''}">${escapeHtml(text)}</span>`;
const actions = (...buttons) => `<div class="stack">${buttons.join('')}</div>`;

/** A button that moves to another step. */
function stepButton(label, target, { main = true } = {}) {
  return `<button type="button" class="button${main ? '' : ' button--ghost'}" data-action="game-step" data-target="${escapeHtml(target)}" data-key="step-${escapeHtml(target)}">${escapeHtml(label)}</button>`;
}

function storyPanel(ctx, game, position) {
  const { state, lang, t } = ctx;
  const step = game.steps[position.step];
  const text = step.text.map((item) => paragraph(pick(item, lang))).join('');

  if (step.ending) {
    return `
      ${tag(pick(step.tag, lang), step.ending)}
      ${title(pick(step.title, lang))}
      ${text}
      ${actions(stepButton(t('gameToLesson'), 'todo'), stepButton(t('gameTryAgain'), game.first, { main: false }))}`;
  }

  const choices = step.choices.map(({ label, target }) => `
    <button type="button" class="answer choice" data-action="game-step" data-target="${escapeHtml(target)}" data-key="step-${escapeHtml(target)}">${escapeHtml(pick(label, lang))}</button>`);
  return `
    ${tag(pick(game.tag, lang))}
    ${title(pick(step.title, lang))}
    ${text}
    ${actions(...choices)}
    ${step.clock ? `<button type="button" class="text-button game__clock-switch" data-action="toggle-clock" data-key="toggle-clock">${escapeHtml(t(state.games.noClock ? 'gameClockOn' : 'gameClockOff'))}</button>` : ''}`;
}

function lessonProgress(ctx, game, position) {
  const { state, t } = ctx;
  const current = lessonStep(position.step);
  const bars = Array.from({ length: LESSON_LENGTH }, (_, i) => {
    const n = i + 1;
    // Step 3 stays empty when the practice was skipped.
    const skipped = n === 3 && current > 3 && !practiceFinished(state.games, game);
    return `<span class="lesson-progress__step${n <= current && !skipped ? ' is-on' : ''}"></span>`;
  }).join('');
  return `<p class="lesson-progress">${bars}<span class="lesson-progress__label">${escapeHtml(t('lessonStep', { n: current, total: LESSON_LENGTH }))}</span></p>`;
}

function todoPanel({ lang, t }, game) {
  const { intro, ways, note } = game.todo;
  return `
    ${title(t('lessonTodoTitle'))}
    ${paragraph(pick(intro, lang))}
    <ul class="stack">${ways.map((way) => `
      <li class="way">${PICTURES[way.picture]}<span><strong class="way__title">${escapeHtml(pick(way.title, lang))}</strong>${escapeHtml(pick(way.text, lang))}</span></li>`).join('')}
    </ul>
    ${paragraph(pick(note, lang))}
    ${actions(stepButton(t('lessonNext'), 'signs'))}`;
}

function signsPanel({ state, lang, t }, game) {
  const practiceLabel = t(practiceFinished(state.games, game) ? 'practiceRepeat' : 'practiceStart');
  return `
    ${title(t('lessonSignsTitle'))}
    <ol class="signs">${game.signs.map((sign, i) => `
      <li class="sign"><span class="sign-number" aria-hidden="true">${i + 1}</span><span><strong>${escapeHtml(pick(sign.title, lang))}</strong> ${escapeHtml(pick(sign.text, lang))}${sign.main ? ` <strong>${escapeHtml(t('lessonMainSign'))}</strong>` : ''}</span></li>`).join('')}
    </ol>
    ${actions(stepButton(practiceLabel, 'practice'), stepButton(t('practiceSkip'), 'moral', { main: false }))}`;
}

function practicePanel({ lang, t }, game, position) {
  const message = game.messages[position.message];
  const answer = position.answers[position.message];
  const total = game.messages.length;
  const count = `<p><strong>${escapeHtml(t('practiceCount', { n: position.message + 1, total }))}</strong></p>`;

  if (answer === undefined) {
    const option = (scam, label) => `<button type="button" class="answer choice" data-action="practice-answer" data-scam="${scam}" data-key="answer-${scam}">${escapeHtml(label)}</button>`;
    return `
      ${count}
      ${title(t('practiceQuestion'))}
      ${message.context ? paragraph(pick(message.context, lang)) : ''}
      <div class="practice-options">${option(true, t('practiceScam'))}${option(false, t('practiceGenuine'))}</div>`;
  }

  const right = answer === message.scam;
  const last = position.message + 1 === total;
  return `
    ${count}
    ${right ? tag(t('practiceRight'), 'safe') : tag(t('practiceWrong'))}
    ${title(t(message.scam ? 'practiceIsScam' : 'practiceIsGenuine'))}
    ${paragraph(pick(message.why, lang))}
    ${actions(`<button type="button" class="button" data-action="practice-next" data-key="practice-next">${escapeHtml(t(last ? 'practiceSeeScore' : 'lessonNext'))}</button>`)}`;
}

function scorePanel({ t }, game, position) {
  const total = game.messages.length;
  const right = practiceScore(game.messages, position.answers);
  let comment = 'practiceScoreLow';
  if (right === total) comment = 'practiceScoreAll';
  else if (right > total / 2) comment = 'practiceScoreMid';
  return `
    ${title(t('practiceScore', { n: right, total }))}
    ${paragraph(t(comment))}
    ${paragraph(t('practiceScoreNote'))}
    ${actions(stepButton(t('practiceToMoral'), 'moral'), stepButton(t('practiceRepeat'), 'practice', { main: false }))}`;
}

function moralButton(button, main, { lang, t }) {
  if (button.type === 'practice') return stepButton(t('practiceStart'), 'practice', { main });
  if (button.type === 'repeat') return stepButton(t('practiceRepeat'), 'practice', { main });
  const look = `button${main ? '' : ' button--ghost'}`;
  if (button.type === 'all-games') return `<a class="${look}" href="#/games" data-key="moral-all-games">${escapeHtml(t('gameAll'))}</a>`;
  return `<button type="button" class="${look}" data-action="next-game" data-slug="${escapeHtml(button.game.slug)}" data-key="next-game">${escapeHtml(t('gameNext', { name: pick(button.game.name, lang) }))}</button>`;
}

function moralPanel(ctx, game) {
  const { state, lang, t } = ctx;
  return `
    ${title(t('lessonMoralTitle'))}
    ${paragraph(pick(game.moral.text, lang))}
    ${paragraph(pick(game.moral.unsure, lang))}
    ${actions(...moralButtons(games, game, state.games).map((button, i) => moralButton(button, i === 0, ctx)))}`;
}

const LESSON_PANELS = {
  todo: todoPanel,
  signs: signsPanel,
  practice: practicePanel,
  score: scorePanel,
  moral: moralPanel,
};

/** The note that explains the invented network. Hidden until its name is tapped. */
function brandNote({ lang, t }, game) {
  if (!game.brandNote) return '';
  const [before, strong, after] = pick(game.brandNote, lang);
  return `
    <div class="brand-note" role="dialog" aria-labelledby="brand-note-text" hidden>
      <p id="brand-note-text">${escapeHtml(before)}<strong>${escapeHtml(strong)}</strong>${escapeHtml(after)}</p>
      <button type="button" class="brand-note__close" data-action="close-brand-note">${escapeHtml(t('gameNoteClose'))}</button>
    </div>`;
}

export function gameView(ctx, game, position) {
  const { t } = ctx;
  const lesson = LESSON_PANELS[position.step];
  const panel = lesson
    ? `${lessonProgress(ctx, game, position)}${lesson(ctx, game, position)}`
    : storyPanel(ctx, game, position);

  return `
    <div class="screen">
      <header class="topbar">
        ${logo()}
        ${languageToggle(ctx)}
      </header>
      <nav class="game-nav" aria-label="${escapeHtml(t('gamesTitle'))}">
        <a class="game-nav__button" href="#/games" data-key="all-games">${icon('back', 19)}${escapeHtml(t('gameAll'))}</a>
        <button type="button" class="game-nav__button" data-action="restart-game" data-key="restart-game">${icon('restart', 19)}${escapeHtml(t('gameRestart'))}</button>
      </nav>

      <div class="game">
        <div class="game__phone">
          ${phone(ctx, game, position)}
          ${brandNote(ctx, game)}
        </div>
        <div class="game__panel">${panel}</div>
      </div>

      <p class="practice-only">${escapeHtml(t('gamesOnlyPractice'))}</p>
    </div>`;
}
