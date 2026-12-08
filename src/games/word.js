// 이름 완성(모음편 3권): 동물 그림을 보고, 흩어진 글자 카드를 차례대로 눌러 이름을 완성한다. (하 + 마 → 하마)
// 다음 글자가 아니면 카드만 살짝 흔들린다(감점 없음). 두 번 틀리면 다음 글자가 반짝인다.
import { h, art } from '@공통/widgets/dom.js';
import { ANIMALS } from '@권자료';
import * as S from '../audio/script.js';
import { ALL_SYLLABLES, pick } from '../data/syllable.js';
import { defineGame, shuffle, el } from './kit.js';
import { HINT_AFTER_WRONG, shake, replayButton } from './syllableKit.js';

export const wordScreen = defineGame({
  background: 'sound-bg',
  build(field, app, ctx) {
    const animals = shuffle([...ANIMALS]);
    const total = animals.length;
    let round = 0;
    let next = 0; // 이번에 놓을 글자 번호
    let wrong = 0;
    let busy = true;

    const board = el('div', 'pt-board wd-board');
    const tray = el('div', 'pt-tray wd-tray');
    field.append(board, tray);

    const ask = () => ctx.say(S.wordAsk(animals[round].name));

    function startRound() {
      const animal = animals[round];
      next = 0;
      wrong = 0;
      app.bar.setDots(round, total);
      board.replaceChildren(
        art('character', animal.key, { class: 'wd-pic' }),
        el('div', 'wd-slots', ...animal.syllables.map(() => el('span', 'wd-slot'))),
      );
      const extra = pick(ALL_SYLLABLES.filter((s) => !animal.syllables.includes(s)), 1)[0];
      const cards = shuffle([...animal.syllables.map((s, i) => ({ s, i })), { s: extra, i: -1 }]);
      tray.replaceChildren(
        ...cards.map(({ s, i }) => h('button', { class: 'pt-card wd-card press', 'data-i': i, 'aria-label': s, onclick: (ev) => place(ev.currentTarget, i) }, el('span', 'sy-glyph', s))),
        replayButton(ask),
      );
      busy = false;
      ask();
    }

    async function place(card, i) {
      if (busy) return;
      const animal = animals[round];
      if (i !== next) {
        wrong += 1; // 감점 없음
        app.sfx.boing();
        shake(card);
        if (wrong >= HINT_AFTER_WRONG) tray.querySelector(`[data-i="${next}"]`)?.classList.add('hint');
        return;
      }
      app.sfx.pop();
      const slot = board.querySelectorAll('.wd-slot')[next];
      slot.textContent = animal.syllables[next];
      slot.classList.add('filled');
      card.classList.add('gone');
      tray.querySelector('.hint')?.classList.remove('hint');
      wrong = 0;
      next += 1;
      if (next < animal.syllables.length) return;
      busy = true;
      app.sfx.yes();
      round += 1;
      app.bar.setDots(round, total);
      if (!(await ctx.say(S.wordDone(animal.name)))) return;
      if (!(await ctx.wait(500))) return;
      if (round >= total) app.finish('word');
      else startRound();
    }

    startRound();
  },
});
