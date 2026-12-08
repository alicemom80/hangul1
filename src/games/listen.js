// 소리 합치기(모음편 3권): "그… 오…"처럼 자음 소리와 모음 소리를 듣고, 합친 글자를 카드 3장 중에서 고른다.
import { ANIMALS } from '@권자료';
import * as S from '../audio/script.js';
import { roundSyllables, choicesFor } from '../data/syllable.js';
import { defineGame, el } from './kit.js';
import { HINT_AFTER_WRONG, IDLE_REPLAY_MS, shake, replayButton, showSyllable, syllableCard } from './syllableKit.js';

const ROUNDS = 8;

export const listenScreen = defineGame({
  background: 'sound-bg',
  build(field, app, ctx) {
    const targets = roundSyllables(ANIMALS.map((a) => a.letter), ROUNDS);
    let round = 0;
    let wrong = 0;
    let busy = true;
    let turn = 0;

    const board = el('div', 'pt-board choose');
    const tray = el('div', 'pt-tray');
    field.append(board, tray);

    const ask = () => ctx.say(S.listenAsk(targets[round]));

    function startRound() {
      const syl = targets[round];
      wrong = 0;
      turn += 1;
      const mine = turn;
      app.bar.setDots(round, ROUNDS);
      board.className = 'pt-board choose';
      board.replaceChildren(...choicesFor(syl).map((s) => syllableCard(s, pick)));
      tray.replaceChildren(replayButton(ask));
      busy = false;
      ask();
      ctx.wait(IDLE_REPLAY_MS).then((ok) => { if (ok && mine === turn && !busy && wrong === 0) ask(); });
    }

    async function pick(s) {
      if (busy) return;
      const syl = targets[round];
      const card = board.querySelector(`[data-syl="${s}"]`);
      busy = true;
      if (s !== syl) {
        wrong += 1; // 감점 없음
        app.sfx.boing();
        shake(card);
        if (wrong >= HINT_AFTER_WRONG) board.querySelector(`[data-syl="${syl}"]`)?.classList.add('hint');
        if ((await ctx.say(S.thisIs(s))) && (await ctx.say(S.LISTEN_AGAIN))) await ask();
        busy = false;
        return;
      }
      app.sfx.yes();
      card?.classList.add('right');
      round += 1;
      app.bar.setDots(round, ROUNDS);
      if (!(await ctx.wait(500))) return;
      const animal = showSyllable(board, syl);
      tray.replaceChildren();
      if (!(await ctx.say(S.blendLine(syl)))) return;
      if (animal && !(await ctx.say(animal.name))) return;
      if (!(await ctx.wait(500))) return;
      if (round >= ROUNDS) app.finish('listen');
      else startRound();
    }

    startRound();
  },
});
