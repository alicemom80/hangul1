// 소리 기차(모음편 3권): 자음을 태운 기관차 뒤에 맞는 모음 객차를 이어 글자를 만든다. "그… 아… 가!"
// 객차는 눌러서 잇는다. 틀리면 그 객차로 만들어진 글자를 알려 준다(감점 없음).
import { h, art } from '@공통/widgets/dom.js';
import { ANIMALS } from '@권자료';
import * as S from '../audio/script.js';
import { VOWELS, compose, split, roundSyllables, pick } from '../data/syllable.js';
import { defineGame, shuffle, el } from './kit.js';
import { HINT_AFTER_WRONG, IDLE_REPLAY_MS, shake, replayButton, showSyllable } from './syllableKit.js';

const ROUNDS = 6;

const car = (vowel, onPick) => h(
  'button',
  { class: 'tr-car press', 'data-vowel': vowel, 'aria-label': vowel, onclick: () => onPick(vowel) },
  art('prop', 'train-car', { class: 'tr-img' }),
  el('span', 'tr-label', vowel),
);

export const trainScreen = defineGame({
  background: 'sound-bg',
  build(field, app, ctx) {
    const targets = roundSyllables(ANIMALS.map((a) => a.letter), ROUNDS);
    let round = 0;
    let wrong = 0;
    let busy = true;
    let turn = 0;

    const board = el('div', 'pt-board tr-board');
    const tray = el('div', 'pt-tray tr-tray');
    field.append(board, tray);

    const ask = () => ctx.say(S.makeAsk(targets[round]));

    function startRound() {
      const syl = targets[round];
      const { cons, vowel } = split(syl);
      wrong = 0;
      turn += 1;
      const mine = turn;
      app.bar.setDots(round, ROUNDS);
      board.className = 'pt-board tr-board';
      board.replaceChildren(
        el('div', 'tr-engine', art('prop', 'train-engine', { class: 'tr-img' }), el('span', 'tr-label', cons)),
        el('div', 'tr-hitch'),
      );
      const options = shuffle([vowel, ...pick(VOWELS.filter((v) => v !== vowel), 2)]);
      tray.replaceChildren(...options.map((v) => car(v, choose)), replayButton(ask));
      busy = false;
      ask();
      ctx.wait(IDLE_REPLAY_MS).then((ok) => { if (ok && mine === turn && !busy && wrong === 0) ask(); });
    }

    async function choose(v) {
      if (busy) return;
      const syl = targets[round];
      const { cons, vowel } = split(syl);
      const node = tray.querySelector(`[data-vowel="${v}"]`);
      busy = true;
      if (v !== vowel) {
        wrong += 1; // 감점 없음
        app.sfx.boing();
        shake(node);
        if (wrong >= HINT_AFTER_WRONG) tray.querySelector(`[data-vowel="${vowel}"]`)?.classList.add('hint');
        if (await ctx.say(S.thisIs(compose(cons, v)))) await ctx.say(S.TRY_AGAIN);
        busy = false;
        return;
      }
      app.sfx.yes();
      board.querySelector('.tr-hitch').replaceWith(node); // 객차가 기관차 뒤로 이어진다
      node.classList.add('hooked');
      round += 1;
      app.bar.setDots(round, ROUNDS);
      if (!(await ctx.say(S.blendLine(syl)))) return;
      const animal = showSyllable(board, syl);
      tray.replaceChildren();
      if (animal && !(await ctx.say(animal.name))) return;
      if (!(await ctx.wait(600))) return;
      if (round >= ROUNDS) app.finish('train');
      else startRound();
    }

    startRound();
  },
});
