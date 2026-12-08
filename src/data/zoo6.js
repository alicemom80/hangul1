// 모음편 3권(전체 6번째 권) 자료: 자음과 모음을 합쳐 받침 없는 글자를 만든다. 화면과 상관없는 순수한 자료.
// 동물 6마리는 이름의 첫 글자가 합친 글자다: 옆에 붙는 모음(하 나 사) / 아래에 붙는 모음(고 두 부).
// 가사(VERSES)는 노래를 만들기 위한 초안이다. 노래(song6.mp3)가 생기면 실제 가사에 맞게 고치고 박자를 찍는다.
import { makeAnimals, makeStickers, makeLines, initialOf } from './zooCommon.js';
import { STICKER_EXTRAS } from './stickerExtras.js';

export { initialOf };

/** 놀이 8가지 (메뉴는 4칸 × 2줄). 노래방만 다른 권과 같고 나머지는 글자 합치기 놀이다 */
export const ACTIVITIES = Object.freeze([
  { key: 'song', name: '노래방' },
  { key: 'combine', name: '글자 합체' },
  { key: 'train', name: '소리 기차' },
  { key: 'dial', name: '글자 다이얼' },
  { key: 'listen', name: '소리 합치기' },
  { key: 'word', name: '이름 완성' },
  { key: 'bingo', name: '글자 빙고' },
  { key: 'stones', name: '징검다리' },
]);
export const ACTIVITY_KEYS = Object.freeze(ACTIVITIES.map((a) => a.key));

export const VOLUME = Object.freeze({
  id: 6,
  kind: 'syllable',
  title: '코끼리와 한글 친구들',
  subtitle: '(모음편 3권)',
  shortName: '한글 친구들 모음편3',
  description: '아이가 동물 친구들과 자음과 모음을 합쳐 받침 없는 글자(가 나 고 두)를 만들고 읽는 놀이 (모음편 3권)',
  storageKey: 'hangul-vowel-vol6',
  songFile: 'song6.mp3', // 아직 없음: 노래를 만들면 public/audio 에 넣는다
  songBg: 'song-bg-6', // 지금은 개울 배경을 복사해 둔 임시 그림 (노래가 생기면 새로 만든다)
});

/** letter: 합친 글자(이름의 첫 글자), letterName: 그 글자의 소리 */
export const ANIMALS = makeAnimals([
  { key: 'hippo', name: '하마', letter: '하', letterName: '하' },
  { key: 'butterfly', name: '나비', letter: '나', letterName: '나' },
  { key: 'lion', name: '사자', letter: '사', letterName: '사' },
  { key: 'whale', name: '고래', letter: '고', letterName: '고' },
  { key: 'mole', name: '두더지', letter: '두', letterName: '두' },
  { key: 'owl', name: '부엉이', letter: '부', letterName: '부' },
]);

export const animalOf = (key) => ANIMALS.find((a) => a.key === key);

export const STICKERS = makeStickers(ANIMALS, STICKER_EXTRAS[6]);
export const stickerOf = (key) => STICKERS.find((a) => a.key === key);
export const MENU_PAGE_SIZE = 6;

/** 노래 가사 (노래 "소리를 합쳐요"): 동물 6마리 × 4줄. t = 이름 첫 글자의 초성 번호 */
export const VERSES = Object.freeze([
  { key: 'hippo', L: '하', t: 18, lines: [['흐', '아', '하', '하마'], ['하품하는', '하마'], ['하하하', '웃어요'], ['흐', '아', '하', '하']] },
  { key: 'butterfly', L: '나', t: 2, lines: [['느', '아', '나', '나비'], ['나풀나풀', '나비'], ['나무', '위로', '날아요'], ['느', '아', '나', '나']] },
  { key: 'lion', L: '사', t: 9, lines: [['스', '아', '사', '사자'], ['사뿐사뿐', '사자'], ['사과', '하나', '냠냠'], ['스', '아', '사', '사']] },
  { key: 'whale', L: '고', t: 0, lines: [['그', '오', '고', '고래'], ['고래', '고래', '큰', '고래'], ['고개', '들고', '푸우'], ['그', '오', '고', '고']] },
  { key: 'mole', L: '두', t: 3, lines: [['드', '우', '두', '두더지'], ['두리번', '두리번'], ['두근두근', '땅', '파요'], ['드', '우', '두', '두']] },
  { key: 'owl', L: '부', t: 7, lines: [['브', '우', '부', '부엉이'], ['부엉부엉', '부엉이'], ['부채처럼', '날개', '쫙'], ['브', '우', '부', '부']] },
]);

/** 줄 시작 시각(초). tools/박자찍기.html 로 찍은 값 */
export const LINE_STARTS = Object.freeze([
  5.83, 8.07, 10.32, 12.50, 14.76, 16.96, 19.17, 21.43, 23.62, 25.84, 28.02, 30.23,
  32.44, 34.65, 36.89, 39.09, 41.38, 43.58, 45.81, 47.99, 50.20, 52.42, 54.65, 56.83,
]);
export const LYRIC_END = 59.11;

export const SCENES = Object.freeze([
  { animal: 'hippo', props: [['nt n1', 'note1'], ['nt n2', 'note2']] },
  { animal: 'butterfly', props: [['pr fl1', 'flowers'], ['nt n3', 'note1']] },
  { animal: 'lion', props: [['nt n1', 'note2'], ['nt n4', 'note1']] },
  { animal: 'whale', props: [['nt n2', 'note1'], ['nt n3', 'note2']] },
  { animal: 'mole', props: [['nt n1', 'note1'], ['nt n4', 'note2']] },
  { animal: 'owl', props: [['nt n2', 'note2'], ['nt n3', 'note1']] },
]);
/** 코끼리가 가운데 크게 나오는 절 번호 (3권에는 코끼리 절이 없어서 -1) */
export const ELEPHANT_VERSE = -1;

export const LINES = makeLines(VERSES);
