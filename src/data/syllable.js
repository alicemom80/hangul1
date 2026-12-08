// 글자 합치기(모음편 3권)의 공통 자료: 자음 + 모음 → 받침 없는 한 글자. 화면과 상관없는 순수한 자료·계산.
//   옆에 붙는 모음(ㅏ ㅓ ㅣ): 가 너 리 / 아래에 붙는 모음(ㅗ ㅜ ㅡ): 고 두 므

const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';

/** 3권에서 쓰는 자음 8개와 모음 6개 (1권에서 배운 기본 모음) */
export const CONSONANTS = Object.freeze(['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅎ']);
export const VOWELS = Object.freeze(['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅡ', 'ㅣ']);

/** 자음 소리(그 느 드 …)와 모음 소리(아 어 오 …): 소리를 이어 읽을 때 쓴다 */
export const CONS_SOUND = Object.freeze({ 'ㄱ': '그', 'ㄴ': '느', 'ㄷ': '드', 'ㄹ': '르', 'ㅁ': '므', 'ㅂ': '브', 'ㅅ': '스', 'ㅎ': '흐' });
export const VOWEL_SOUND = Object.freeze({ 'ㅏ': '아', 'ㅓ': '어', 'ㅗ': '오', 'ㅜ': '우', 'ㅡ': '으', 'ㅣ': '이' });

/** 자음 + 모음 → 글자 (받침 없음). 예: compose('ㄱ', 'ㅗ') → '고' */
export function compose(cons, vowel) {
  const l = CHO.indexOf(cons);
  const v = JUNG.indexOf(vowel);
  if (l < 0 || v < 0) throw new Error(`[syllable] 합칠 수 없는 자모입니다: ${cons} ${vowel}`);
  return String.fromCharCode(0xac00 + (l * 21 + v) * 28);
}

/** 글자 → { cons, vowel } (받침이 있거나 한글이 아니면 null) */
export function split(syl) {
  const c = syl.charCodeAt(0) - 0xac00;
  if (c < 0 || c >= 11172 || c % 28 !== 0) return null;
  return { cons: CHO[Math.floor(c / 588)], vowel: JUNG[Math.floor((c % 588) / 28)] };
}

/** 모음이 자음 아래에 붙는지 (ㅗ ㅜ ㅡ) — 아니면 옆에 붙는다 */
export const isBelow = (vowel) => 'ㅗㅛㅜㅠㅡ'.includes(vowel);

/** 3권에서 쓰는 글자 전체 (자음 8 × 모음 6 = 48자) */
export const ALL_SYLLABLES = Object.freeze(CONSONANTS.flatMap((c) => VOWELS.map((v) => compose(c, v))));

/** 가나다 표: 모음 한 줄에 자음 8글자 (첫 줄이 "가 나 다 라 마 바 사 하") */
export const syllableTable = () => VOWELS.map((v) => CONSONANTS.map((c) => compose(c, v)));

/** 소리 이어 읽기: "그… 아… 가!" (withResult=false 면 "그… 아…"까지만) */
export function blendText(syl, withResult = true) {
  const p = split(syl);
  const head = `${CONS_SOUND[p.cons]}… ${VOWEL_SOUND[p.vowel]}…`;
  return withResult ? `${head} ${syl}!` : head;
}

const shuffled = (list, rnd) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rnd() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
export { shuffled };

/** 목록에서 n개를 겹치지 않게 고른다 */
export const pick = (list, n, rnd = Math.random) => shuffled(list, rnd).slice(0, n);

/** 한 판의 문제 글자: 동물 이름 첫 글자들을 모두 넣고, 나머지는 다른 글자로 채워 섞는다 */
export function roundSyllables(animalLetters, total, rnd = Math.random) {
  const rest = pick(ALL_SYLLABLES.filter((s) => !animalLetters.includes(s)), Math.max(0, total - animalLetters.length), rnd);
  return shuffled([...animalLetters, ...rest], rnd).slice(0, total);
}

/** 빙고 판에서 줄이 완성됐는지 (3x3, 칸 번호 0~8) */
export const BINGO_LINES = Object.freeze([[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]);
export const hasBingo = (stamped) => BINGO_LINES.some((line) => line.every((i) => stamped.has(i)));

/**
 * 정답과 헷갈릴 만한 보기 2개: 자음만 다른 글자 하나 + 모음만 다른 글자 하나 (가 → 나, 고)
 * @returns 정답을 포함해 섞은 3개
 */
export function choicesFor(syl, rnd = Math.random) {
  const { cons, vowel } = split(syl);
  const otherCons = pick(CONSONANTS.filter((c) => c !== cons), 1, rnd)[0];
  const otherVowel = pick(VOWELS.filter((v) => v !== vowel), 1, rnd)[0];
  return shuffled([syl, compose(otherCons, vowel), compose(cons, otherVowel)], rnd);
}
