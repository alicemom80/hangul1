// 글자 빙고(모음편 3권): 3x3 판에서 들려주는 글자를 찾아 누르면 도장이 찍힌다. 한 줄이 완성되면 빙고!
import { h, art } from '@공통/widgets/dom.js';
import { ANIMALS } from '@권자료';
import * as S from '../audio/script.js';
import { roundSyllables, hasBingo } from '../data/syllable.js';
import { defineGame, shuffle, el } from './kit.js';
import { HINT_AFTER_WRONG, shake, replayButton } from './syllableKit.js';

const CELLS = 9;

export const bingoScreen = defineGame({
  background: 'sound-bg',
  build(field, app, ctx) {
    const cells = roundSyllables(ANIMALS.map((a) => a.letter), CELLS);
    const order = shuffle(cells.map((_, i) => i)); // 묻는 순서 (칸 번호)
    const stamped = new Set();
    let asked = 0;
    let wrong = 0;
    let busy = true;

    const grid = el('div', 'bg-grid', ...cells.map((s, i) =>
      h('button', { class: 'bg-cell press', 'data-i': i, 'aria-label': s, onclick: () => tap(i) }, el('span', 'sy-glyph', s))));
    const board = el('div', 'bg-board', art('prop', 'bingo-board', { class: 'bg-img' }), grid);
    const tray = el('div', 'pt-tray bg-tray');
    field.append(board, tray);

    const target = () => order[asked];
    const ask = () => ctx.say(S.findAsk(cells[target()]));

    function nextAsk() {
      wrong = 0;
      app.bar.setDots(stamped.size, CELLS);
      tray.replaceChildren(replayButton(ask));
      busy = false;
      ask();
    }

    async function tap(i) {
      if (busy || stamped.has(i)) return;
      const cell = grid.querySelector(`[data-i="${i}"]`);
      if (i !== target()) {
        wrong += 1; // 감점 없음
        app.sfx.boing();
        shake(cell);
        if (wrong >= HINT_AFTER_WRONG) grid.querySelector(`[data-i="${target()}"]`)?.classList.add('hint');
        busy = true;
        if (await ctx.say(S.thisIs(cells[i]))) await ask();
        busy = false;
        return;
      }
      busy = true;
      app.sfx.yes();
      stamped.add(i);
      cell.classList.remove('hint');
      cell.classList.add('stamped');
      cell.append(art('prop', 'stamp', { class: 'bg-stamp' }));
      asked += 1;
      app.bar.setDots(stamped.size, CELLS);
      if (!(await ctx.say(S.blendLine(cells[i])))) return;
      if (hasBingo(stamped)) {
        board.classList.add('bingo');
        if (!(await ctx.say(S.BINGO_DONE))) return;
        if (!(await ctx.wait(500))) return;
        app.finish('bingo');
        return;
      }
      nextAsk();
    }

    nextAsk();
  },
});
