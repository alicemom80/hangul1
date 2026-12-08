// 모음 길 찾기(모음편): 기준 막대에 짧은 막대를 붙여 모음을 만들고(붙이기), 소리와 방향을 듣고 모음을 고른다(고르기).
// 틀려도 감점이 없다. 틀리면 방금 고른 모음을 부드럽게 알려 주고, 두 번 틀리면 정답이 반짝인다.
import { h, art } from '@공통/widgets/dom.js';
import { ANIMALS } from '@권자료';
import * as S from '../audio/script.js';
import { NAME_OF, buildRounds, lettersOf, ROUNDS_TOTAL } from '../data/vowelPath.js';
import { defineGame, enableDrag, elementAt, shuffle, el } from './kit.js';

const HINT_AFTER_WRONG = 2;
const IDLE_REPLAY_MS = 6000; // 아무것도 안 하면 문제를 한 번 더 들려준다
const SHAKE_MS = 450;

const animalOfLetter = (letter) => ANIMALS.find((a) => a.letter === letter);
const sideOf = (stage, letter) => Object.keys(stage.sides).find((side) => stage.sides[side] === letter);

export const pathScreen = defineGame({
  background: 'sound-bg',
  build(field, app, ctx) {
    const rounds = buildRounds();
    let round = 0;
    let wrong = 0;
    let busy = true;
    let turn = 0; // 라운드마다 올라가서, 지난 라운드의 "한 번 더 들려주기"가 끼어들지 않게 한다

    const board = el('div', 'pt-board');
    const tray = el('div', 'pt-tray');
    field.append(board, tray);

    const askOf = (r) => (r.type === 'make' ? S.pathMake(r.target) : S.pathAsk(r.target));
    const replay = () => h(
      'button',
      { class: 'pt-ear press', 'aria-label': '다시 듣기', onclick: () => ctx.say(askOf(rounds[round])) },
      art('icon', 'speaker', { class: 'ico' }),
    );
    const shake = (node) => {
      node?.classList.add('shake');
      setTimeout(() => node?.classList.remove('shake'), SHAKE_MS);
    };

    function startMake(r) {
      board.className = `pt-board make ${r.stage.axis}`;
      board.replaceChildren(
        el('div', 'pt-base'),
        ...Object.keys(r.stage.sides).map((side) => h('div', { class: `pt-slot ${side}`, 'data-side': side })),
      );
      tray.replaceChildren(h('div', { class: `pt-piece ${r.stage.axis}`, 'aria-label': '짧은 막대' }), replay());
    }

    function startChoose(r) {
      board.className = 'pt-board choose';
      board.replaceChildren(
        ...shuffle(lettersOf(r.stage)).map((letter) =>
          h('button', { class: 'pt-card press', 'data-letter': letter, 'aria-label': NAME_OF[letter], onclick: () => pick(letter) },
            el('span', 'pt-glyph', letter))),
      );
      tray.replaceChildren(replay());
    }

    function startRound() {
      const r = rounds[round];
      wrong = 0;
      turn += 1;
      const mine = turn;
      app.bar.setDots(round, ROUNDS_TOTAL);
      if (r.type === 'make') startMake(r);
      else startChoose(r);
      busy = false;
      ctx.say(askOf(r));
      ctx.wait(IDLE_REPLAY_MS).then((ok) => { if (ok && mine === turn && !busy && wrong === 0) ctx.say(askOf(r)); });
    }

    async function succeed(r, onShow) {
      busy = true;
      app.sfx.yes();
      onShow();
      round += 1;
      app.bar.setDots(round, ROUNDS_TOTAL);
      if (!(await ctx.wait(400))) return;
      if (r.type === 'make') {
        const animal = animalOfLetter(r.target);
        board.className = 'pt-board done';
        board.replaceChildren(
          el('span', 'pt-glyph', r.target),
          animal ? el('div', 'pt-fig', art('character', animal.key, { class: 'pt-pic' }), el('span', 'pt-name', animal.name)) : null,
        );
        tray.replaceChildren();
      }
      if (!(await ctx.say(S.pathRight(r.target)))) return;
      // 붙이기에서는 이 모음으로 시작하는 동물의 이름도 글자로 보여 주고 읽어 준다 (녹음된 동물 이름 문장을 쓴다)
      const named = r.type === 'make' ? animalOfLetter(r.target) : null;
      if (named && !(await ctx.say(named.name))) return;
      if (!(await ctx.wait(500))) return;
      if (round >= ROUNDS_TOTAL) app.finish('path');
      else startRound();
    }

    function attach(side) {
      const r = rounds[round];
      const made = r.stage.sides[side];
      if (made !== r.target) {
        wrong += 1; // 감점 없음
        app.sfx.boing();
        shake(tray.querySelector('.pt-piece'));
        shake(board.querySelector(`.pt-slot[data-side="${side}"]`));
        if (wrong >= HINT_AFTER_WRONG) board.querySelector(`.pt-slot[data-side="${sideOf(r.stage, r.target)}"]`)?.classList.add('hint');
        ctx.say(S.pathMakeWrong(made, r.target));
        return;
      }
      succeed(r, () => {
        board.querySelector(`.pt-slot[data-side="${side}"]`)?.classList.add('filled');
        tray.querySelector('.pt-piece')?.classList.add('gone');
      });
    }

    function pick(letter) {
      if (busy) return;
      const r = rounds[round];
      const card = board.querySelector(`[data-letter="${letter}"]`);
      if (letter !== r.target) {
        wrong += 1; // 감점 없음
        app.sfx.boing();
        shake(card);
        if (wrong >= HINT_AFTER_WRONG) board.querySelector(`[data-letter="${r.target}"]`)?.classList.add('hint');
        ctx.say(S.pathChooseWrong(letter, r.target));
        return;
      }
      succeed(r, () => card?.classList.add('right'));
    }

    enableDrag(tray, {
      selector: '.pt-piece',
      onStart: () => busy,
      onDrop: (piece, x, y) => {
        const slot = elementAt(x, y, '.pt-slot');
        if (slot && !busy) attach(slot.dataset.side);
      },
    });

    startRound();
  },
});
