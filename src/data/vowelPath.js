// 모음 길 찾기(모음편 전용)의 자료: 기준 막대 하나에 짧은 막대를 어느 쪽에 붙이느냐로 모음이 정해진다. 화면과 상관없는 순수한 자료.
//   세로 막대 ㅣ: 오른쪽에 붙이면 ㅏ, 왼쪽에 붙이면 ㅓ
//   가로 막대 ㅡ: 위에 붙이면 ㅗ, 아래에 붙이면 ㅜ

export const NAME_OF = Object.freeze({ 'ㅏ': '아', 'ㅓ': '어', 'ㅗ': '오', 'ㅜ': '우', 'ㅣ': '이', 'ㅡ': '으' });
export const DIR_OF = Object.freeze({ 'ㅏ': '오른쪽', 'ㅓ': '왼쪽', 'ㅗ': '위쪽', 'ㅜ': '아래쪽' });

/** 단계: axis v = 세로 기준, h = 가로 기준. sides = 짧은 막대를 붙이는 자리 → 만들어지는 모음 */
export const STAGES = Object.freeze([
  Object.freeze({ axis: 'v', base: 'ㅣ', sides: Object.freeze({ right: 'ㅏ', left: 'ㅓ' }) }),
  Object.freeze({ axis: 'h', base: 'ㅡ', sides: Object.freeze({ up: 'ㅗ', down: 'ㅜ' }) }),
]);

const MAKE_PER_STAGE = 2;
const CHOOSE_PER_STAGE = 3;
export const ROUNDS_TOTAL = STAGES.length * (MAKE_PER_STAGE + CHOOSE_PER_STAGE);

/** 단계의 모음 3개: 기준 막대와 만들어지는 두 모음 */
export const lettersOf = (stage) => [stage.base, ...Object.values(stage.sides)];

const shuffled = (list, rnd) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rnd() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/**
 * 한 판의 순서: 단계마다 "붙이기" 2번(두 모음을 한 번씩) → "고르기" 3번(모음 3개를 한 번씩).
 * @returns [{ type: 'make' | 'choose', stage, target }]
 */
export function buildRounds(rnd = Math.random) {
  return STAGES.flatMap((stage) => [
    ...shuffled(Object.values(stage.sides), rnd).map((target) => ({ type: 'make', stage, target })),
    ...shuffled(lettersOf(stage), rnd).slice(0, CHOOSE_PER_STAGE).map((target) => ({ type: 'choose', stage, target })),
  ]);
}
