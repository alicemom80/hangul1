// 모음편 2권(전체 5번째 권) 자료: 동물 친구 6마리(획을 더한 모음 ㅑ ㅕ ㅛ ㅠ ㅐ ㅔ)와 노래 가사. 화면과 상관없는 순수한 자료.
// 동물 이름이 모두 'ㅇ'으로 시작하므로, 놀이의 기준은 첫소리가 아니라 모음 소리다.
// 가사(VERSES)는 노래를 만들기 위한 초안이다. 노래(song5.mp3)와 다르면 실제 가사에 맞게 고치고,
// 박자(LINE_STARTS)는 tools/박자찍기.html 로 찍어서 넣는다. 비워 두면 노래 길이에 맞춘 대략의 박자로 나온다.
import { makeAnimals, makeStickers, makeLines, ACTIVITIES as BASE_ACTIVITIES, initialOf } from './zooCommon.js';
import { STICKER_EXTRAS } from './stickerExtras.js';

export { initialOf };

/** 놀이 8가지: 글자와 상관없는 "짝 맞추기" 자리에 모음편 2권 전용 "모음 더하기"를 넣는다 (메뉴는 4칸 × 2줄) */
export const ACTIVITIES = Object.freeze(BASE_ACTIVITIES.map((a) => (a.key === 'match' ? { key: 'add', name: '모음 더하기' } : a)));
export const ACTIVITY_KEYS = Object.freeze(ACTIVITIES.map((a) => a.key));

export const VOLUME = Object.freeze({
  id: 5,
  kind: 'vowel',
  title: '코끼리와 한글 친구들',
  subtitle: '(모음편 2권)',
  shortName: '한글 친구들 모음편2',
  description: '아이가 동물 친구들과 막대를 더해 만드는 모음(ㅑ ㅕ ㅛ ㅠ ㅐ ㅔ)의 소리와 모양을 익히는 놀이 (모음편 2권)',
  storageKey: 'hangul-vowel-vol5',
  songFile: 'song5.mp3',
  songBg: 'song-bg-5', // 하늘과 무지개 배경
});

/** letter: 모음, letterName: 모음 이름(소리와 같다) */
export const ANIMALS = makeAnimals([
  { key: 'yak', name: '야크', letter: 'ㅑ', letterName: '야' },
  { key: 'goat', name: '염소', letter: 'ㅕ', letterName: '여' },
  { key: 'dragon', name: '용', letter: 'ㅛ', letterName: '요' },
  { key: 'unicorn', name: '유니콘', letter: 'ㅠ', letterName: '유' },
  { key: 'caterpillar', name: '애벌레', letter: 'ㅐ', letterName: '애' },
  { key: 'emu', name: '에뮤', letter: 'ㅔ', letterName: '에' },
]);

export const animalOf = (key) => ANIMALS.find((a) => a.key === key);

/** 스티커 보상으로 받을 수 있는 동물 전체 (이 권 동물 + 덤). 이름은 stickerOf 로 찾는다 */
export const STICKERS = makeStickers(ANIMALS, STICKER_EXTRAS[5]);
export const stickerOf = (key) => STICKERS.find((a) => a.key === key);
export const MENU_PAGE_SIZE = 6;

/** 노래 가사 초안: 동물 6마리 × 4줄 = 24줄. t = 이름 첫 글자의 초성 번호 (모두 ㅇ 11) */
export const VERSES = Object.freeze([
  { key: 'yak', L: 'ㅑ', t: 11, lines: [['야', '야크', '야크', '야크'], ['야금야금', '풀을', '먹어요'], ['야호', '야호', '산에', '올라요'], ['야크', '야크', '야', '야']] },
  { key: 'goat', L: 'ㅕ', t: 11, lines: [['여', '염소', '염소', '염소'], ['여기저기', '뛰어다녀요'], ['열심히', '풀을', '먹어요'], ['염소', '염소', '여', '여']] },
  { key: 'dragon', L: 'ㅛ', t: 11, lines: [['요', '용', '용', '용'], ['요리조리', '날아다녀요'], ['용감하게', '불을', '뿜어요'], ['용', '용', '요', '요']] },
  { key: 'unicorn', L: 'ㅠ', t: 11, lines: [['유', '유니콘', '유니콘', '유니콘'], ['유유히', '하늘을', '달려요'], ['유리처럼', '반짝이는', '뿔'], ['유니콘', '유니콘', '유', '유']] },
  { key: 'caterpillar', L: 'ㅐ', t: 11, lines: [['애', '애벌레', '애벌레', '애벌레'], ['애쓰며', '나뭇잎을', '먹어요'], ['애기처럼', '꿈틀꿈틀'], ['애벌레', '애벌레', '애', '애']] },
  { key: 'emu', L: 'ㅔ', t: 11, lines: [['에', '에뮤', '에뮤', '에뮤'], ['에헤헤', '웃으며', '달려요'], ['에메랄드', '알을', '품어요'], ['에뮤', '에뮤', '에', '에']] },
]);

/** 줄 시작 시각(초) 24개. 비워 두면(빈 목록) 노래 길이에 맞춰 대략 나눈다. 박자찍기로 찍은 뒤 여기에 붙여 넣는다. */
export const LINE_STARTS = Object.freeze([
  3.21, 5.53, 7.75, 9.96, 12.19, 14.42, 16.62, 18.84, 21.08, 23.29, 25.52, 27.72,
  29.96, 32.21, 34.4, 36.65, 38.8, 41.07, 43.3, 45.51, 47.74, 49.98, 52.14, 54.42,
]);
export const LYRIC_END = 56.62; // 마지막 가사가 끝나는 시각 (박자를 찍을 때 같이 찍는다)

/** 노래 화면의 장면 (설명은 zoo1.js 참고). 소품 그림을 더 만들면 props 에 넣는다. */
export const SCENES = Object.freeze([
  { animal: 'yak', props: [['nt n1', 'note1'], ['nt n2', 'note2']] },
  { animal: 'goat', props: [['nt n3', 'note1'], ['nt n4', 'note2']] },
  { animal: 'dragon', props: [['nt n1', 'note2'], ['nt n4', 'note1']] },
  { animal: 'unicorn', props: [['nt n2', 'note1'], ['nt n3', 'note2']] },
  { animal: 'caterpillar', props: [['pr fl1', 'flowers'], ['nt n1', 'note1'], ['nt n4', 'note2']] },
  { animal: 'emu', props: [['nt n2', 'note2'], ['nt n3', 'note1']] },
]);
/** 코끼리가 가운데 크게 나오는 절 번호 (모음편 2권에는 코끼리 절이 없어서 -1) */
export const ELEPHANT_VERSE = -1;

export const LINES = makeLines(VERSES);
