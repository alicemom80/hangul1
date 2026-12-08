// 글자 합치기 놀이(모음편 3권)들이 함께 쓰는 도우미: 다시 듣기 버튼, 흔들기, 정답 뒤 그 글자로 시작하는 낱말 그림 보여 주기.
import { h, art } from '@공통/widgets/dom.js';
import { ANIMALS, STICKERS } from '@권자료';
import { SYLLABLE_PICTURES } from '../data/syllablePictures.js';
import { el } from './kit.js';

const SHAKE_MS = 450;
export const HINT_AFTER_WRONG = 2;
export const IDLE_REPLAY_MS = 6000;

const LONG_NAME = 5; // 이보다 긴 낱말(브라키오사우루스 …)은 글자를 줄여서 칸 안에 넣는다

/**
 * 그 글자로 시작하는 낱말 그림 { kind, key, name } (없으면 undefined).
 * 찾는 차례: 이 권 동물 → 낱말 그림 목록 → 스티커 동물
 */
export function pictureOfSyllable(syl) {
  const animal = ANIMALS.find((a) => a.letter === syl);
  if (animal) return { kind: 'character', key: animal.key, name: animal.name };
  const picture = SYLLABLE_PICTURES[syl];
  if (picture) return { kind: 'picture', ...picture };
  const sticker = STICKERS.find((a) => a.name.startsWith(syl));
  return sticker ? { kind: 'character', key: sticker.key, name: sticker.name } : undefined;
}

/** 낱말 그림 + 이름 (이름이 길면 글자를 줄인다) */
export const pictureFigure = (pic, cls = 'pt') => el('div', `${cls}-fig`,
  art(pic.kind, pic.key, { class: `${cls}-pic` }),
  el('span', `${cls}-name${pic.name.length > LONG_NAME ? ' long' : ''}`, pic.name));

/** 잠깐 좌우로 흔든다 (틀렸을 때) */
export function shake(node) {
  node?.classList.add('shake');
  setTimeout(() => node?.classList.remove('shake'), SHAKE_MS);
}

/** 문제를 한 번 더 들려주는 귀 버튼 */
export const replayButton = (onClick) => h(
  'button',
  { class: 'pt-ear press', 'aria-label': '다시 듣기', onclick: onClick },
  art('icon', 'speaker', { class: 'ico' }),
);

/** 큰 글자 + (그 글자로 시작하는 낱말 그림이 있으면) 그림과 이름. 그림 정보를 돌려준다 */
export function showSyllable(board, syl) {
  const pic = pictureOfSyllable(syl);
  const big = el('span', 'sy-big', syl);
  // 그림이 없는 글자는 글자만 보여 준다 (replaceChildren 에 null 을 넘기면 "null" 이라는 글이 찍힌다)
  if (pic) board.replaceChildren(big, pictureFigure(pic));
  else board.replaceChildren(big);
  return pic;
}

/** 글자 카드 (누르는 보기) */
export const syllableCard = (syl, onPick) =>
  h('button', { class: 'pt-card press', 'data-syl': syl, 'aria-label': syl, onclick: () => onPick(syl) }, el('span', 'sy-glyph', syl));
