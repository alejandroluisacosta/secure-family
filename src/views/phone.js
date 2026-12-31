import { escapeHtml, icon } from '../lib/html.js';
import { pick } from '../lib/i18n.js';
import { CLOCK_LOW, hasClock, lessonStep, practiceScore } from '../lib/games.js';

// The drawn phone in the practice games. Nothing on it is real: there is no input field,
// and links are plain text.

const CALL_SCREENS = ['ring', 'call', 'callHurry'];

/** The invented network's logo: two photos and a heart. */
const BRAND_LOGO = '<svg class="brand-logo" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="7" y="2.5" width="14" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.8" transform="rotate(9 14 9)"/><rect x="2.5" y="7" width="14" height="14" rx="3" fill="currentColor"/><path class="brand-logo__heart" d="M9.5 17.5l-3.3-3.2a2 2 0 0 1 3.3-2.2 2 2 0 0 1 3.3 2.2z"/></svg>';

const HANDSET = '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/></svg>';

const SHIELD = '<svg width="84" height="84" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3l7 3v5c0 4.6-3 8.1-7 10-4-1.9-7-5.4-7-10V6z"/><path d="M8.6 12.2l2.4 2.4 4.6-4.8"/></svg>';

export function clockText(seconds) {
  return `0:${String(seconds).padStart(2, '0')}`;
}

export function clockIsLow(seconds) {
  return seconds <= CLOCK_LOW;
}

/**
 * A part of the scammer's message. mode says how to show it:
 * 'live' (tappable), 'crossed' (don't use this), 'marked' (numbered warning signs) or null.
 */
function part({ text, sign, target }, { mode, lang }) {
  const html = escapeHtml(pick(text, lang));
  if (sign && mode === 'marked') return `<mark class="mark">${html}<sup class="sign-number">${sign}</sup></mark>`;
  if (target && mode === 'crossed') return `<mark class="mark mark--crossed">${html}</mark>`;
  if (target && mode === 'live') return `<button type="button" class="phone-number" data-action="game-step" data-target="${escapeHtml(target)}" data-key="phone-target">${html}</button>`;
  return html;
}

const parts = (list, view) => list.map((item) => part(item, view)).join('');

/** Text with the invented network's name turned into a button that explains it. */
function withBrand(text, { game, lang }) {
  const brand = pick(game.brand, lang);
  const button = `<button type="button" class="brand-name" data-action="brand-note" data-key="brand-note" aria-expanded="false" aria-haspopup="dialog"><span class="brand-name__text">${escapeHtml(brand)}</span><span class="brand-name__mark" aria-hidden="true">?</span></button>`;
  return text.split(brand).map(escapeHtml).join(button);
}

const avatar = (content, extraClass = '') => `<span class="avatar ${extraClass}" aria-hidden="true">${content}</span>`;
const initial = (name) => escapeHtml(name.charAt(0));

/** delay is in seconds, so a conversation arrives one message at a time. */
function bubble(html, { mine = false, delay } = {}) {
  const arrives = delay !== undefined;
  return `<p class="bubble${mine ? ' bubble--mine' : ''}${arrives ? ' arrives' : ''}"${arrives ? ` style="--delay: ${delay}s"` : ''}>${html}</p>`;
}

function chat(from, body) {
  return `
    <div class="phone__screen">
      <div class="chat-from">${from}</div>
      <div class="chat">${body}</div>
    </div>`;
}

const chatNote = (html) => `<p class="chat__note">${html}</p>`;

function codeMessage({ from, text }, lang, delay) {
  return `<p class="code-message${delay !== undefined ? ' arrives' : ''}"${delay !== undefined ? ` style="--delay: ${delay}s"` : ''}><strong>${escapeHtml(pick(from, lang))}</strong>${escapeHtml(pick(text, lang))}</p>`;
}

/* The bank text and the call */

function sms(view, { replied = false } = {}) {
  const { game: { phone }, lang, mode, t } = view;
  const live = mode === 'live';
  return chat(
    `${avatar(initial(pick(phone.sender.text, lang)))}${part(phone.sender, view)}`,
    `${chatNote(escapeHtml(t('phoneToday')))}
     ${bubble(parts(phone.sms, view), live ? { delay: 0.3 } : {})}
     ${replied ? bubble(escapeHtml(pick(phone.reply, lang)), { mine: true }) : ''}`,
  );
}

function callScreen({ game: { phone }, lang }, status, body) {
  return `
    <div class="call">
      <div class="call__who">${escapeHtml(pick(phone.sender.text, lang))}<p class="call__status">${status}</p></div>
      ${body}
    </div>`;
}

const speech = (text, delay) => `<p class="speech arrives" style="--delay: ${delay}s">${escapeHtml(text)}</p>`;

function onCall(view, body) {
  const { game: { phone }, lang } = view;
  return callScreen(view, `${escapeHtml(pick(phone.caller, lang))} · ${escapeHtml(pick(phone.onCall, lang))}`, body);
}

function bank({ game: { phone }, lang }, { lost = false } = {}) {
  const row = ({ name, amount }, extraClass = '') => `<li class="movement ${extraClass}"><span>${escapeHtml(pick(name, lang))}</span><span class="movement__amount">${escapeHtml(pick(amount, lang))}</span></li>`;
  return `
    <div class="phone__screen">
      <div class="bank">
        <strong class="bank__name">${escapeHtml(pick(phone.sender.text, lang))}</strong>
        <p>${escapeHtml(pick(phone.balanceLabel, lang))}</p>
        <p class="bank__balance">${escapeHtml(pick(lost ? phone.balanceLost : phone.balance, lang))}</p>
      </div>
      <div class="movements">
        <p><strong>${escapeHtml(pick(phone.movementsLabel, lang))}</strong></p>
        <ul>${lost ? row(phone.stolen, 'movement--stolen') : ''}${phone.movements.map((movement) => row(movement)).join('')}</ul>
      </div>
    </div>`;
}

/* The email and the social account */

function email(view) {
  const { game: { phone }, lang, mode } = view;
  const label = escapeHtml(pick(phone.button.text, lang));
  const button = mode === 'live'
    ? `<button type="button" class="fake-button" data-action="game-step" data-target="${escapeHtml(phone.button.target)}" data-key="phone-target">${label}</button>`
    : `<span class="fake-button${mode === 'crossed' ? ' fake-button--crossed' : ''}">${mode === 'marked' ? part(phone.button, view) : label}</span>`;
  return `
    <div class="phone__screen">
      <div class="email">
        <div class="email__from">
          ${avatar(BRAND_LOGO, 'avatar--brand')}
          <span><strong class="email__name">${withBrand(pick(phone.sender.text, lang), view)}</strong>${part(phone.address, view)}</span>
        </div>
        <p class="email__subject">${parts(phone.subject, view)}</p>
        ${phone.body.map((paragraph) => `<p>${parts(paragraph, view)}</p>`).join('')}
        ${button}
      </div>
    </div>`;
}

/** The fake sign-in page. Its fields are only drawn: nobody can type a real password here. */
function webPage(view, { text, fields, marked = false, after = '' }) {
  const { game, lang } = view;
  const { web } = game.phone;
  const address = escapeHtml(pick(web.address, lang));
  return `
    <div class="phone__screen">
      <div class="web-address">${marked ? `<mark class="mark">${address}</mark>` : address}</div>
      <div class="web-page">
        <strong class="web-page__brand">${BRAND_LOGO}${withBrand(pick(game.brand, lang), view)}</strong>
        <p>${escapeHtml(pick(text, lang))}</p>
        ${fields.map((field) => `<div class="fake-field">${escapeHtml(pick(field, lang))}</div>`).join('')}
        <span class="fake-button">${escapeHtml(pick(web.button, lang))}</span>
      </div>
      ${after}
    </div>`;
}

function socialApp(view, title, rows) {
  const { game, lang } = view;
  return `
    <div class="phone__screen">
      <div class="app-bar">${BRAND_LOGO}${withBrand(pick(game.brand, lang), view)} · ${escapeHtml(pick(title, lang))}</div>
      <ul class="app-rows">${rows.map(({ title: rowTitle, text, highlight, check }) => `
        <li class="app-row${highlight ? ' app-row--highlight' : ''}">${rowTitle ? `<strong>${check ? icon('check', 18, 'icon--green') : ''}${escapeHtml(pick(rowTitle, lang))}</strong>` : ''}${text ? escapeHtml(pick(text, lang)) : ''}</li>`).join('')}
      </ul>
    </div>`;
}

/** One function per screen name used in the games' steps. */
const SCREENS = {
  sms: (view) => sms(view),
  smsReplied: (view) => sms(view, { replied: true }),
  ring: (view) => callScreen(view, escapeHtml(pick(view.game.phone.calling, view.lang)), `<div class="ring">${HANDSET}</div>`),
  call: (view) => {
    const { phone } = view.game;
    return onCall(view, phone.speech.map((text, i) => speech(pick(text, view.lang), 0.3 + i * 1.1)).join('') + codeMessage(phone.code, view.lang, 2.4));
  },
  callHurry: (view) => {
    const { phone } = view.game;
    return onCall(view, `
      ${codeMessage(phone.code, view.lang)}
      ${bubble(escapeHtml(pick(phone.question, view.lang)), { mine: true, delay: 0 })}
      ${speech(pick(phone.answer, view.lang), 0.9)}`);
  },
  bank: (view) => bank(view),
  bankLost: (view) => bank(view, { lost: true }),

  email: (view) => email(view),
  emailReply: (view) => {
    const { phone } = view.game;
    return chat(
      `${avatar(BRAND_LOGO, 'avatar--brand')}${withBrand(pick(phone.sender.text, view.lang), view)}`,
      bubble(escapeHtml(pick(phone.reply, view.lang)), { mine: true }) + bubble(escapeHtml(pick(phone.answer, view.lang)), { delay: 0.8 }),
    );
  },
  web: (view) => {
    const { web } = view.game.phone;
    return webPage(view, { text: web.text, fields: web.fields });
  },
  webAddress: (view) => {
    const { web } = view.game.phone;
    return webPage(view, { text: web.text, fields: web.fields, marked: true });
  },
  webCode: (view) => {
    const { web, code } = view.game.phone;
    return webPage(view, {
      text: web.codeText,
      fields: [web.codeField],
      after: `<div class="chat">${codeMessage(code, view.lang, 0.8)}</div>`,
    });
  },
  friends: ({ game, lang }) => {
    const { name, label, request, answer } = game.phone.friends;
    return chat(
      `${avatar(initial(pick(name, lang)))}${escapeHtml(pick(name, lang))}`,
      chatNote(escapeHtml(pick(label, lang)))
        + bubble(escapeHtml(pick(request, lang)), { mine: true, delay: 0 })
        + bubble(escapeHtml(pick(answer, lang)), { delay: 1 }),
    );
  },
  notices: (view) => {
    const { title, allGood, list } = view.game.phone.notices;
    return socialApp(view, title, [
      { title: allGood, highlight: true, check: true },
      ...list.map(({ text, when }) => ({ title: text, text: when })),
    ]);
  },
  security: (view) => {
    const { title, action, when, status } = view.game.phone.security;
    return socialApp(view, title, [{ title: action, text: when, highlight: true }, { text: status }]);
  },
};

export const SCREEN_NAMES = Object.keys(SCREENS);

/* The lesson */

function practiceScreen({ game, position, lang, t }) {
  const { from, text, link } = game.messages[position.message];
  const name = pick(from, lang);
  return chat(
    `${avatar(initial(name))}${escapeHtml(name)}`,
    chatNote(escapeHtml(t('phoneToday')))
      + bubble(`${escapeHtml(pick(text, lang))}${link ? ` <u>${escapeHtml(pick(link, lang))}</u>` : ''}`, { delay: 0 }),
  );
}

function scoreScreen({ game, position }) {
  const { messages } = game;
  const dots = messages.map((message, i) => {
    const right = position.answers[i] === message.scam;
    return `<span class="dot${right ? '' : ' dot--missed'}">${right ? '✓' : '–'}</span>`;
  }).join('');
  return `
    <div class="phone__screen">
      <div class="score">
        <span class="score__number">${practiceScore(messages, position.answers)}/${messages.length}</span>
        <div class="score__dots" aria-hidden="true">${dots}</div>
      </div>
    </div>`;
}

function moralScreen({ t }) {
  return `<div class="moral">${SHIELD}<p>${escapeHtml(t('lessonMoralStop'))}</p><p class="moral__second">${escapeHtml(t('lessonMoralCheck'))}</p></div>`;
}

function screenHtml(view) {
  const { game, position: { step } } = view;
  if (step === 'practice') return practiceScreen(view);
  if (step === 'score') return scoreScreen(view);
  if (step === 'moral') return moralScreen(view);

  // The first two lesson steps go back to the original message.
  const { screen } = game.steps[lessonStep(step) ? game.first : step];
  const modes = { [game.first]: 'live', todo: 'crossed', signs: 'marked' };
  return SCREENS[screen]({ ...view, mode: modes[step] ?? null });
}

export function phone(ctx, game, position) {
  const { state, lang, t } = ctx;
  const { step, seconds } = position;
  let look = '';
  if (step === 'moral') look = ' phone--brown';
  else if (CALL_SCREENS.includes(game.steps[step]?.screen)) look = ' phone--dark';

  return `
    <section class="phone${look}" aria-label="${escapeHtml(t('phoneLabel'))}">
      <div class="phone__bar" aria-hidden="true"><span>${escapeHtml(t('phoneTime'))}</span><span class="phone__battery"></span></div>
      ${hasClock(game, position, state.games.noClock) ? `
      <div class="clock${clockIsLow(seconds) ? ' clock--low' : ''}" role="timer"><span>${escapeHtml(pick(game.clockLabel, lang))}</span><strong class="clock__time">${clockText(seconds)}</strong></div>` : ''}
      <div class="phone__content" id="phone-content">${screenHtml({ game, position, lang, t })}</div>
    </section>`;
}
