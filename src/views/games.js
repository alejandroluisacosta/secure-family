import { escapeHtml, icon } from '../lib/html.js';
import { pick } from '../lib/i18n.js';
import { practiceFinished } from '../lib/games.js';
import { comingSoon, games } from '../content/games.js';
import { topBar } from './shared.js';

function statusHtml(game, ctx) {
  const { state, t } = ctx;
  if (!state.games.played[game.id]) return `<span class="game-card__status">${escapeHtml(t('gamesMinutes'))}</span>`;
  const practice = practiceFinished(state.games, game) ? ` · ${t('gamesPractice', { n: state.games.practice[game.id] })}` : '';
  return `<span class="game-card__status game-card__status--done">${icon('check', 18)}${escapeHtml(t('gamesDone') + practice)}</span>`;
}

function gameCard(game, ctx) {
  const { state, lang, t } = ctx;
  const [before, strong, after = ''] = pick(game.preview.text, lang);
  return `
    <li>
      <a class="card--link game-card" href="#/games/${escapeHtml(game.slug)}" data-key="game-${escapeHtml(game.id)}">
        <span class="game-card__picture" aria-hidden="true">
          <span class="mini-phone">
            <strong class="mini-phone__from">${escapeHtml(pick(game.preview.from, lang))}</strong>
            <span class="mini-phone__text">${escapeHtml(before)}<strong>${escapeHtml(strong)}</strong>${escapeHtml(after)}</span>
          </span>
        </span>
        <span class="game-card__body">
          ${statusHtml(game, ctx)}
          <span class="game-card__name">${escapeHtml(pick(game.name, lang))}</span>
          <span class="card__text">${escapeHtml(pick(game.teaser, lang))}</span>
          <span class="pill-button">${escapeHtml(t(state.games.played[game.id] ? 'gamesPlayAgain' : 'gamesPlay'))}</span>
        </span>
      </a>
    </li>`;
}

export function gamesView(ctx) {
  const { lang, t } = ctx;
  return `
    <div class="screen">
      ${topBar(ctx, { title: '', backLabel: t('home') })}

      <div class="intro">
        <h1 class="game-title" tabindex="-1">${escapeHtml(t('gamesTitle'))}</h1>
        <p class="lead">${escapeHtml(t('gamesIntro'))}</p>
      </div>

      <ul class="game-cards">${games.map((game) => gameCard(game, ctx)).join('')}</ul>

      <section class="stack">
        <h2 class="section-title">${escapeHtml(t('gamesSoon'))}</h2>
        <ul class="coming-soon">${comingSoon.map((name) => `<li class="card card--dashed">${escapeHtml(pick(name, lang))}</li>`).join('')}</ul>
      </section>

      <p class="practice-only">${escapeHtml(t('gamesOnlyPractice'))}</p>
    </div>`;
}
