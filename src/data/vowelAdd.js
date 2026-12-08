// 모음 더하기(모음편 2권 전용)의 자료: 1권에서 배운 모음(ㅏ ㅓ ㅗ ㅜ)에 막대를 하나 더하면 새 모음이 된다. 화면과 상관없는 순수한 자료.
//   짧은 막대 하나 더: ㅏ→ㅑ  ㅓ→ㅕ  ㅗ→ㅛ  ㅜ→ㅠ
//   긴 막대(ㅣ) 하나 더: ㅏ→ㅐ  ㅓ→ㅔ

export const NAME_OF = Object.freeze({
  'ㅏ': '아', 'ㅓ': '어', 'ㅗ': '오', 'ㅜ': '우',
  'ㅑ': '야', 'ㅕ': '여', 'ㅛ': '요', 'ㅠ': '유', 'ㅐ': '애', 'ㅔ': '에',
});
/** 새 모음을 만들 때 바탕이 되는 모음 */
export const BASE_OF = Object.freeze({ 'ㅑ': 'ㅏ', 'ㅕ': 'ㅓ', 'ㅛ': 'ㅗ', 'ㅠ': 'ㅜ', 'ㅐ': 'ㅏ', 'ㅔ': 'ㅓ' });
/** 더하는 막대: 짧은 막대(short) 또는 긴 막대(long) */
export const STICK_OF = Object.freeze({ 'ㅑ': 'short', 'ㅕ': 'short', 'ㅛ': 'short', 'ㅠ': 'short', 'ㅐ': 'long', 'ㅔ': 'long' });

/**
 * 단계: makes = 이 단계에서 만드는 두 모음, extra = 고르기 보기에 끼는 바탕 모음.
 * axis v = 세로 기준(ㅏ ㅓ), h = 가로 기준(ㅗ ㅜ)
 */
export const STAGES = Object.freeze([
  Object.freeze({ axis: 'v', stick: 'short', makes: Object.freeze(['ㅑ', 'ㅕ']), extra: 'ㅏ' }),
  Object.freeze({ axis: 'h', stick: 'short', makes: Object.freeze(['ㅛ', 'ㅠ']), extra: 'ㅗ' }),
  Object.freeze({ axis: 'v', stick: 'long', makes: Object.freeze(['ㅐ', 'ㅔ']), extra: 'ㅏ' }),
]);

const MAKE_PER_STAGE = 2;
const CHOOSE_PER_STAGE = 2;
export const ROUNDS_TOTAL = STAGES.length * (MAKE_PER_STAGE + CHOOSE_PER_STAGE);

/** 고르기 보기: 이 단계에서 만드는 두 모음과 바탕 모음 */
export const lettersOf = (stage) => [...stage.makes, stage.extra];

const shuffled = (list, rnd) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rnd() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/**
 * 한 판의 순서: 단계마다 "붙이기" 2번(두 모음을 한 번씩) → "고르기" 2번(두 모음을 한 번씩).
 * @returns [{ type: 'make' | 'choose', stage, target }]
 */
export function buildRounds(rnd = Math.random) {
  return STAGES.flatMap((stage) => [
    ...shuffled(stage.makes, rnd).map((target) => ({ type: 'make', stage, target })),
    ...shuffled(stage.makes, rnd).map((target) => ({ type: 'choose', stage, target })),
  ]);
}
