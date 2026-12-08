// 글자 다이얼(모음편 3권): "돌려요!" 버튼을 누르면 자음 돌림판과 모음 돌림판이 빙글빙글 돌다가 차례로 멈추고,
// 나온 글자를 "브… 우… 부!" 하고 읽어 준다. 틀리는 것이 없는 놀이. 8번 돌리면 끝난다.
// 나오는 글자는 무작위처럼 보이지만, 8번 안에 이 권 동물 이름의 첫 글자가 모두 한 번씩 나온다 (겹치지 않음).
import { h, art } from '@공통/widgets/dom.js';
import { ANIMALS } from '@권자료';
import * as S from '../audio/script.js';
import { CONSONANTS, VOWELS, split, roundSyllables } from '../data/syllable.js';
import { defineGame, el } from './kit.js';
import { pictureOfSyllable, pictureFigure } from './syllableKit.js';

const GOAL = 8; // 8번 돌리면 끝
const CONS_SPIN_MS = 1600; // 자음판이 먼저 멈추고
const VOWEL_SPIN_MS = 2200; // 모음판이 조금 뒤에 멈춘다
const TICK_MS = 90; // 도는 동안 가운데 글자가 바뀌는 간격
const EXTRA_TURNS = 3; // 한 번 돌릴 때 적어도 이만큼 바퀴를 돈다

const pickOther = (list, current) => {
  const others = list.filter((x) => x !== current);
  return others[Math.floor(Math.random() * others.length)];
};

export const dialScreen = defineGame({
  background: 'sound-bg',
  build(field, app, ctx) {
    const targets = roundSyllables(ANIMALS.map((a) => a.letter), GOAL);
    let round = 0;
    let busy = false;

    const makeDial = (kind, list) => {
      const label = el('span', 'dl-label', list[0]);
      const wheel = art('prop', 'dial-wheel', { class: 'dl-wheel' });
      const face = el('div', `dl-face ${kind}`, wheel, label);
      return { face, label, wheel, list, deg: 0 };
    };
    const consDial = makeDial('c', CONSONANTS);
    const vowelDial = makeDial('v', VOWELS);
    const result = el('span', 'sy-big dl-result', '?');
    const animalBox = el('div', 'dl-animal');
    const spinButton = h('button', { class: 'dl-spin press', 'aria-label': '돌려요', onclick: () => spinOnce() }, '돌려요!');

    // 한 판(격자): 윗줄 [자음판 + 모음판 = 글자], 아랫줄 [두 돌림판 가운데의 버튼 | 글자 아래의 동물]
    field.append(el('div', 'dl-board',
      el('div', 'dl-grid', consDial.face, el('span', 'dl-op', '+'), vowelDial.face, el('span', 'dl-op', '='), result, spinButton, animalBox)));

    /** 돌림판 하나를 ms 동안 돌리다가 final 글자에서 멈춘다. 화면을 떠나면 바로 멈춘다 */
    function spinDial(d, final, ms) {
      d.deg += 360 * EXTRA_TURNS + 60 * (1 + Math.floor(Math.random() * 5));
      d.wheel.style.transition = `transform ${ms}ms cubic-bezier(0.15, 0.6, 0.2, 1)`;
      d.wheel.style.transform = `rotate(${d.deg}deg)`;
      const started = Date.now();
      const timer = setInterval(() => {
        if (!ctx.alive() || Date.now() - started >= ms - TICK_MS) {
          clearInterval(timer);
          return;
        }
        d.label.textContent = pickOther(d.list, d.label.textContent);
      }, TICK_MS);
      return ctx.wait(ms).then((ok) => {
        clearInterval(timer);
        if (!ok) return false;
        d.label.textContent = final;
        d.face.classList.remove('stop');
        void d.face.offsetWidth; // 같은 판이 다시 멈춰도 튀어 오르게
        d.face.classList.add('stop');
        app.sfx.pop();
        return true;
      });
    }

    async function spinOnce() {
      if (busy || round >= GOAL) return;
      busy = true;
      spinButton.disabled = true;
      const syl = targets[round];
      const { cons, vowel } = split(syl);
      result.textContent = '?';
      result.classList.remove('pop');
      animalBox.replaceChildren();

      const consStop = spinDial(consDial, cons, CONS_SPIN_MS);
      const vowelStop = spinDial(vowelDial, vowel, VOWEL_SPIN_MS);
      if (!(await consStop) || !(await vowelStop)) return;

      result.textContent = syl;
      void result.offsetWidth;
      result.classList.add('pop');
      round += 1;
      app.bar.setDots(round, GOAL);
      if (!(await ctx.say(S.blendLine(syl)))) return;
      const pic = pictureOfSyllable(syl);
      if (pic) {
        animalBox.replaceChildren(pictureFigure(pic, 'dl'));
        if (!(await ctx.say(pic.name))) return;
      }
      if (round >= GOAL) {
        app.sfx.yes();
        if (!(await ctx.say(S.DIAL_DONE))) return;
        app.finish('dial');
        return;
      }
      busy = false;
      spinButton.disabled = false;
    }

    app.bar.setDots(0, GOAL);
    ctx.say(S.DIAL_HINT);
  },
});
