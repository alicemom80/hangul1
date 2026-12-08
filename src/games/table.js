// 가나다 표(모음편 3권 덤 화면): 자음은 가로, 모음은 세로. 글자 칸을 누르면 "그… 아… 가!" 하고 소리를 합쳐 읽어 준다.
// 정답·점수·스티커 없이 마음대로 눌러 보는 화면이라 끝이 없다 (그래서 main.js 의 LOCK_NOW 에 들어 있다).
import { h } from '@공통/widgets/dom.js';
import * as S from '../audio/script.js';
import { CONSONANTS, VOWELS, syllableTable } from '../data/syllable.js';
import { defineGame, el } from './kit.js';

const LIT_MS = 900;

export const tableScreen = defineGame({
  background: 'sound-bg',
  build(field, app) {
    const heads = {
      cons: CONSONANTS.map((c) => el('span', 'gt-head gt-cons', c)),
      vowel: VOWELS.map((v) => el('span', 'gt-head gt-vowel', v)),
    };
    let litTimer = null;

    function light(col, row) {
      clearTimeout(litTimer);
      [...heads.cons, ...heads.vowel].forEach((n) => n.classList.remove('lit'));
      heads.cons[col].classList.add('lit');
      heads.vowel[row].classList.add('lit');
      litTimer = setTimeout(() => [heads.cons[col], heads.vowel[row]].forEach((n) => n.classList.remove('lit')), LIT_MS);
    }

    function tap(cell, syl, col, row) {
      app.say(S.blendLine(syl)); // 새로 누르면 앞 소리는 끊긴다
      light(col, row);
      cell.classList.remove('pop');
      void cell.offsetWidth; // 같은 칸을 다시 눌러도 다시 튀어 오르게
      cell.classList.add('pop');
    }

    const cells = syllableTable().flatMap((line, row) => [
      heads.vowel[row],
      ...line.map((syl, col) => {
        const cell = h('button', { class: 'gt-cell press', 'aria-label': syl }, syl);
        cell.addEventListener('click', () => tap(cell, syl, col, row));
        return cell;
      }),
    ]);
    field.append(el('div', 'gt-grid', el('span', 'gt-corner'), ...heads.cons, ...cells));
  },
});
