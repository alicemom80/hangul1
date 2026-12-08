// 징검다리(모음편 3권): 개울 위 징검돌 3개 중 들려주는 글자가 적힌 돌을 누르면 코끼리가 그 돌로 폴짝 건너간다.
// 틀린 돌은 살짝 흔들리기만 한다(감점 없음). 다섯 번 건너면 개울을 다 건넌다.
import { h, art } from '@공통/widgets/dom.js';
import { ANIMALS } from '@권자료';
import * as S from '../audio/script.js';
import { roundSyllables, choicesFor } from '../data/syllable.js';
import { defineGame, el } from './kit.js';
import { HINT_AFTER_WRONG, IDLE_REPLAY_MS, shake, replayButton } from './syllableKit.js';

const STEPS = 5;

export const stonesScreen = defineGame({
  background: 'stream-bg',
  build(field, app, ctx) {
    const targets = roundSyllables(ANIMALS.map((a) => a.letter), STEPS);
    let step = 0;
    let wrong = 0;
    let busy = true;
    let turn = 0;

    const hero = art('character', 'elephant-idle', { class: 'st-hero' });
    const row = el('div', 'st-row');
    const tray = el('div', 'st-tray');
    field.append(row, hero, tray);

    const ask = () => ctx.say(S.stonesAsk(targets[step]));
    // 코끼리는 둑에서 기다리다가 맞힌 돌 위로 폴짝 올라간다 (offset 값은 화면 배율과 상관없는 놀이판 좌표)
    const toBank = () => { hero.classList.remove('on'); hero.style.left = ''; };
    const hopOnto = (stone) => {
      hero.classList.add('on');
      hero.style.left = `${row.offsetLeft + stone.offsetLeft + (stone.offsetWidth - hero.offsetWidth) / 2}px`;
    };

    function startStep() {
      const syl = targets[step];
      wrong = 0;
      turn += 1;
      const mine = turn;
      app.bar.setDots(step, STEPS);
      toBank();
      row.replaceChildren(...choicesFor(syl).map((s) =>
        h('button', { class: 'st-stone press', 'data-syl': s, 'aria-label': s, onclick: () => tap(s) },
          art('prop', 'stone', { class: 'st-img' }), el('span', 'st-label', s))));
      tray.replaceChildren(replayButton(ask));
      busy = false;
      ask();
      ctx.wait(IDLE_REPLAY_MS).then((ok) => { if (ok && mine === turn && !busy && wrong === 0) ask(); });
    }

    async function tap(s) {
      if (busy) return;
      const syl = targets[step];
      const stone = row.querySelector(`[data-syl="${s}"]`);
      busy = true;
      if (s !== syl) {
        wrong += 1; // 감점 없음
        app.sfx.boing();
        shake(stone);
        if (wrong >= HINT_AFTER_WRONG) row.querySelector(`[data-syl="${syl}"]`)?.classList.add('hint');
        if (await ctx.say(S.thisIs(s))) await ask();
        busy = false;
        return;
      }
      app.sfx.yes();
      stone.classList.add('right');
      step += 1;
      hopOnto(stone);
      app.bar.setDots(step, STEPS);
      if (!(await ctx.say(S.blendLine(syl)))) return;
      if (step >= STEPS) {
        hero.classList.add('done');
        if (!(await ctx.say(S.STONES_DONE))) return;
        if (!(await ctx.wait(400))) return;
        app.finish('stones');
        return;
      }
      startStep();
    }

    startStep();
  },
});
