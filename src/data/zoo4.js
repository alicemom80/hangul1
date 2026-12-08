// 모음편 1권(전체 4번째 권) 자료: 동물원 친구 6마리(기본 모음 ㅏ ㅓ ㅗ ㅜ ㅡ ㅣ)와 노래 가사. 화면과 상관없는 순수한 자료.
// 동물 이름이 모두 'ㅇ'으로 시작하므로, 놀이의 기준은 첫소리가 아니라 모음 소리다.
// 가사(VERSES)는 노래를 만들기 위한 초안이다. 노래(song4.mp3)와 다르면 실제 가사에 맞게 고치고,
// 박자(LINE_STARTS)는 tools/박자찍기.html 로 찍어서 넣는다. 비워 두면 노래 길이에 맞춘 대략의 박자로 나온다.
import { makeAnimals, makeStickers, makeLines, ACTIVITIES as BASE_ACTIVITIES, initialOf } from './zooCommon.js';
import { STICKER_EXTRAS } from './stickerExtras.js';

export { initialOf };

/** 놀이 8가지: 글자와 상관없는 "짝 맞추기" 자리에 모음편 전용 "모음 길 찾기"를 넣는다 (메뉴는 4칸 × 2줄) */
export const ACTIVITIES = Object.freeze(BASE_ACTIVITIES.map((a) => (a.key === 'match' ? { key: 'path', name: '모음 길 찾기' } : a)));
export const ACTIVITY_KEYS = Object.freeze(ACTIVITIES.map((a) => a.key));

export const VOLUME = Object.freeze({
  id: 4,
  kind: 'vowel',
  title: '코끼리와 한글 친구들',
  subtitle: '(모음편 1권)',
  shortName: '한글 친구들 모음편1',
  description: '아이가 동물 친구들과 기본 모음 소리와 모양을 익히는 놀이 (모음편 1권)',
  storageKey: 'hangul-vowel-vol4',
  songFile: 'song4.mp3',
  songBg: 'song-bg-4', // 연못가 배경 (anidoodle 로 코드로 그림)
});

/** letter: 모음, letterName: 모음 이름(소리와 같다) */
export const ANIMALS = makeAnimals([
  { key: 'crocodile', name: '악어', letter: 'ㅏ', letterName: '아' },
  { key: 'zebra', name: '얼룩말', letter: 'ㅓ', letterName: '어' },
  { key: 'duck', name: '오리', letter: 'ㅗ', letterName: '오' },
  { key: 'axolotl', name: '우파루파', letter: 'ㅜ', letterName: '우' },
  { key: 'sweetfish', name: '은어', letter: 'ㅡ', letterName: '으' },
  { key: 'iguana', name: '이구아나', letter: 'ㅣ', letterName: '이' },
]);

export const animalOf = (key) => ANIMALS.find((a) => a.key === key);

/** 스티커 보상으로 받을 수 있는 동물 전체 (이 권 동물 + 덤). 이름은 stickerOf 로 찾는다 */
export const STICKERS = makeStickers(ANIMALS, STICKER_EXTRAS[4]);
export const stickerOf = (key) => STICKERS.find((a) => a.key === key);
export const MENU_PAGE_SIZE = 6;

/** 노래 가사 초안: 동물 6마리 × 4줄 = 24줄. t = 이름 첫 글자의 초성 번호 (모두 ㅇ 11) */
export const VERSES = Object.freeze([
  { key: 'crocodile', L: 'ㅏ', t: 11, lines: [['아', '악어', '악어', '악어'], ['아앙', '입을', '크게', '벌려요'], ['아주', '천천히', '헤엄쳐요'], ['악어', '악어', '아', '아']] },
  { key: 'zebra', L: 'ㅓ', t: 11, lines: [['어', '얼룩말', '얼룩말', '얼룩말'], ['어슬렁어슬렁', '걸어가요'], ['얼룩얼룩', '줄무늬', '예뻐요'], ['얼룩말', '얼룩말', '어', '어']] },
  { key: 'duck', L: 'ㅗ', t: 11, lines: [['오', '오리', '오리', '오리'], ['오종종', '걸어가요'], ['오물오물', '먹이를', '먹어요'], ['오리', '오리', '오', '오']] },
  { key: 'axolotl', L: 'ㅜ', t: 11, lines: [['우', '우파루파', '우파루파', '우파루파'], ['웃는', '얼굴', '귀여워요'], ['우르르', '물속을', '헤엄쳐요'], ['우파루파', '우파루파', '우', '우']] },
  { key: 'sweetfish', L: 'ㅡ', t: 11, lines: [['으', '은어', '은어', '은어'], ['은빛', '비늘', '반짝여요'], ['으쌰으쌰', '헤엄쳐요'], ['은어', '은어', '으', '으']] },
  { key: 'iguana', L: 'ㅣ', t: 11, lines: [['이', '이구아나', '이구아나', '이구아나'], ['이리저리', '기어가요'], ['이파리', '먹으며', '냠냠'], ['이구아나', '이구아나', '이', '이']] },
]);

/** 줄 시작 시각(초) 24개. 비워 두면(빈 목록) 노래 길이에 맞춰 대략 나눈다. 박자찍기로 찍은 뒤 여기에 붙여 넣는다. */
export const LINE_STARTS = Object.freeze([
  2.12, 4.42, 6.65, 8.89, 11.21, 13.42, 15.70, 17.96, 20.17, 22.50, 24.78, 27.05,
  29.29, 33.84, 36.09, 38.33, 42.87, 45.17, 47.46, 49.72, 51.96, 56.45, 58.74, 61.03,
]);
export const LYRIC_END = 65.62; // 마지막 가사가 끝나는 시각 (박자를 찍을 때 같이 찍는다)

/** 노래 화면의 장면 (설명은 zoo1.js 참고). 소품 그림을 더 만들면 props 에 넣는다. */
export const SCENES = Object.freeze([
  { animal: 'crocodile', props: [['pr rk1', 'rock'], ['nt n1', 'note1'], ['nt n2', 'note2']] },
  { animal: 'zebra', props: [['nt n3', 'note1'], ['nt n4', 'note2']] },
  { animal: 'duck', props: [['nt n1', 'note2'], ['nt n4', 'note1']] },
  { animal: 'axolotl', props: [['nt n2', 'note1'], ['nt n3', 'note2']] },
  { animal: 'sweetfish', props: [['nt n1', 'note1'], ['nt n4', 'note2']] },
  { animal: 'iguana', props: [['pr fl1', 'flowers'], ['nt n2', 'note2'], ['nt n3', 'note1']] },
]);
/** 코끼리가 가운데 크게 나오는 절 번호 (모음편 1권에는 코끼리 절이 없어서 -1) */
export const ELEPHANT_VERSE = -1;

export const LINES = makeLines(VERSES);
