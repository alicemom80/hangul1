// 글자 합체(모음편 3권): 모음 옆(ㅏ ㅓ ㅣ) 또는 위(ㅗ ㅜ ㅡ)의 점선 자리에 자음 카드를 끌어 놓아 글자를 만든다.
// 틀리면 방금 만든 글자를 알려 주고(감점 없음), 두 번 틀리면 정답 자음이 반짝인다.
import { h } from '@공통/widgets/dom.js';
import { ANIMALS } from '@권자료';
import * as S from '../audio/script.js';
import { CONSONANTS, compose, split, isBelow, roundSyllables, pick } from '../data/syllable.js';
import { defineGame, enableDrag, elementAt, shuffle, el } from './kit.js';
import { HINT_AFTER_WRONG, IDLE_REPLAY_MS, shake, replayButton, showSyllable } from './syllableKit.js';

const ROUNDS = 8;

export const combineScreen = defineGame({
  background: 'sound-bg',
  build(field, app, ctx) {
    const targets = roundSyllables(ANIMALS.map((a) => a.letter), ROUNDS);
    let round = 0;
    let wrong = 0;
    let busy = true;
    let turn = 0;

    const board = el('div', 'pt-board sy-board');
    const tray = el('div', 'pt-tray');
    field.append(board, tray);

    const ask = () => ctx.say(S.makeAsk(targets[round]));

    function startRound() {
      const syl = targets[round];
      const { cons, vowel } = split(syl);
      wrong = 0;
      turn += 1;
      const mine = turn;
      app.bar.setDots(round, ROUNDS);
      board.className = 'pt-board sy-board';
      board.replaceChildren(el('div', `sy-cell ${isBelow(vowel) ? 'below' : 'side'}`, el('span', 'sy-slot'), el('span', 'sy-vowel', vowel)));
      const options = shuffle([cons, ...pick(CONSONANTS.filter((c) => c !== cons), 2)]);
      tray.replaceChildren(...options.map((c) => h('div', { class: 'sy-piece', 'data-cons': c, 'aria-label': c }, c)), replayButton(ask));
      busy = false;
      ask();
      ctx.wait(IDLE_REPLAY_MS).then((ok) => { if (ok && mine === turn && !busy && wrong === 0) ask(); });
    }

    async function succeed(syl, piece) {
      busy = true;
      app.sfx.yes();
      const slot = board.querySelector('.sy-slot');
      slot.textContent = split(syl).cons;
      slot.classList.add('filled');
      piece.classList.add('gone');
      round += 1;
      app.bar.setDots(round, ROUNDS);
      if (!(await ctx.wait(500))) return;
      const animal = showSyllable(board, syl);
      tray.replaceChildren();
      if (!(await ctx.say(S.blendLine(syl)))) return;
      if (animal && !(await ctx.say(animal.name))) return;
      if (!(await ctx.wait(500))) return;
      if (round >= ROUNDS) app.finish('combine');
      else startRound();
    }

    async function drop(piece) {
      const syl = targets[round];
      const { cons, vowel } = split(syl);
      if (piece.dataset.cons === cons) {
        succeed(syl, piece);
        return;
      }
      wrong += 1; // 감점 없음
      app.sfx.boing();
      shake(piece);
      if (wrong >= HINT_AFTER_WRONG) tray.querySelector(`[data-cons="${cons}"]`)?.classList.add('hint');
      busy = true;
      const ok = await ctx.say(S.thisIs(compose(piece.dataset.cons, vowel)));
      busy = false;
      if (ok) ctx.say(S.TRY_AGAIN);
    }

    enableDrag(tray, {
      selector: '.sy-piece',
      onStart: () => busy,
      onDrop: (piece, x, y) => {
        // 칸에 끌어다 놓았거나, 끌지 않고 톡 눌렀으면 답을 낸다
        const r = piece.getBoundingClientRect();
        const tapped = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
        if (!busy && (tapped || elementAt(x, y, '.sy-cell'))) drop(piece);
      },
    });

    startRound();
  },
});
