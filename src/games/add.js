// 모음 더하기(모음편 2권): 1권에서 배운 모음에 막대를 하나 더 붙여 새 모음을 만들고(붙이기), 소리를 듣고 새 모음을 고른다(고르기).
// 틀려도 감점이 없다. 틀리면 방금 만든(고른) 모음을 부드럽게 알려 주고, 두 번 틀리면 정답이 반짝인다.
import { h, art } from '@공통/widgets/dom.js';
import { ANIMALS } from '@권자료';
import * as S from '../audio/script.js';
import { NAME_OF, BASE_OF, buildRounds, lettersOf, ROUNDS_TOTAL } from '../data/vowelAdd.js';
import { defineGame, enableDrag, elementAt, shuffle, el } from './kit.js';

const HINT_AFTER_WRONG = 2;
const IDLE_REPLAY_MS = 6000; // 아무것도 안 하면 문제를 한 번 더 들려준다
const SHAKE_MS = 450;

/** 바탕 모음의 모양 이름 (CSS 의 .k-a .k-eo .k-o .k-u) */
const KEY_OF = Object.freeze({ 'ㅏ': 'k-a', 'ㅓ': 'k-eo', 'ㅗ': 'k-o', 'ㅜ': 'k-u' });
/** 짧은 막대는 세로 모음(ㅏ ㅓ)에는 가로로, 가로 모음(ㅗ ㅜ)에는 세로로 붙는다 */
const PIECE_OF = (stage) => (stage.stick === 'long' ? 'long' : stage.axis === 'v' ? 'short-v' : 'short-h');

const animalOfLetter = (letter) => ANIMALS.find((a) => a.letter === letter);

/** 바탕 모음 그림: 파란 막대들 + 새 막대가 들어갈 점선 자리 */
const figure = (made, stick) => h(
  'div',
  { class: `ad-fig ${KEY_OF[BASE_OF[made]]} ${stick}`, 'data-made': made, 'aria-label': NAME_OF[BASE_OF[made]] },
  el('span', 'ad-bar'),
  el('span', 'ad-s0'),
  el('span', 'ad-slot'),
);

export const addScreen = defineGame({
  background: 'sound-bg',
  build(field, app, ctx) {
    const rounds = buildRounds();
    let round = 0;
    let wrong = 0;
    let busy = true;
    let turn = 0; // 라운드마다 올라가서, 지난 라운드의 "한 번 더 들려주기"가 끼어들지 않게 한다

    const board = el('div', 'pt-board ad-board');
    const tray = el('div', 'pt-tray ad-tray');
    field.append(board, tray);

    const askOf = (r) => (r.type === 'make' ? S.addMake(r.target) : S.addAsk(r.target));
    const replay = () => h(
      'button',
      { class: 'pt-ear press', 'aria-label': '다시 듣기', onclick: () => ctx.say(askOf(rounds[round])) },
      art('icon', 'speaker', { class: 'ico' }),
    );
    const shake = (node) => {
      node?.classList.add('shake');
      setTimeout(() => node?.classList.remove('shake'), SHAKE_MS);
    };
    const figureOf = (made) => board.querySelector(`.ad-fig[data-made="${made}"]`);

    function startMake(r) {
      board.className = 'pt-board ad-board make';
      board.replaceChildren(...shuffle(r.stage.makes).map((made) => figure(made, r.stage.stick)));
      tray.replaceChildren(h('div', { class: `ad-piece ${PIECE_OF(r.stage)}`, 'aria-label': r.stage.stick === 'long' ? '긴 막대' : '짧은 막대' }), replay());
    }

    function startChoose(r) {
      board.className = 'pt-board ad-board choose';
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
      const animal = animalOfLetter(r.target);
      if (r.type === 'make') {
        board.className = 'pt-board ad-board done';
        board.replaceChildren(
          el('span', 'pt-glyph', r.target),
          animal ? el('div', 'pt-fig', art('character', animal.key, { class: 'pt-pic' }), el('span', 'pt-name', animal.name)) : null,
        );
        tray.replaceChildren();
      }
      if (!(await ctx.say(S.addRight(r.target)))) return;
      // 붙이기에서는 이 모음으로 시작하는 동물의 이름도 글자로 보여 주고 읽어 준다 (녹음된 동물 이름 문장을 쓴다)
      if (r.type === 'make' && animal && !(await ctx.say(animal.name))) return;
      if (!(await ctx.wait(500))) return;
      if (round >= ROUNDS_TOTAL) app.finish('add');
      else startRound();
    }

    function attach(made) {
      const r = rounds[round];
      if (made !== r.target) {
        wrong += 1; // 감점 없음
        app.sfx.boing();
        shake(tray.querySelector('.ad-piece'));
        shake(figureOf(made));
        if (wrong >= HINT_AFTER_WRONG) figureOf(r.target)?.classList.add('hint');
        ctx.say(S.addMakeWrong(made, r.target));
        return;
      }
      succeed(r, () => {
        const fig = figureOf(made);
        fig?.classList.add('done');
        fig?.querySelector('.ad-slot')?.classList.add('filled');
        tray.querySelector('.ad-piece')?.classList.add('gone');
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
        ctx.say(S.addChooseWrong(letter, r.target));
        return;
      }
      succeed(r, () => card?.classList.add('right'));
    }

    enableDrag(tray, {
      selector: '.ad-piece',
      onStart: () => busy,
      onDrop: (piece, x, y) => {
        const fig = elementAt(x, y, '.ad-fig');
        if (fig && !busy) attach(fig.dataset.made);
      },
    });

    startRound();
  },
});
