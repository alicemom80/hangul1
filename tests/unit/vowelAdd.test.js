// 모음 더하기(모음편 2권 전용)의 자료와 안내 문장을 확인한다. (tests/unit/vowelPath.test.js 와 같은 방식)
import { describe, test, expect } from 'vitest';
import { STAGES, NAME_OF, BASE_OF, STICK_OF, ROUNDS_TOTAL, buildRounds, lettersOf } from '../../src/data/vowelAdd.js';
import * as S from '../../src/audio/script.js';
import { ACTIVITIES, ACTIVITY_KEYS, ANIMALS } from '../../src/data/zoo5.js';

describe('모음 더하기 자료', () => {
  test('3단계가 새 모음 6개를 두 개씩 만들고, 만드는 모음마다 바탕 모음과 막대 종류가 있다', () => {
    expect(STAGES.flatMap((s) => s.makes)).toEqual(['ㅑ', 'ㅕ', 'ㅛ', 'ㅠ', 'ㅐ', 'ㅔ']);
    STAGES.flatMap((s) => s.makes).forEach((v) => {
      expect(BASE_OF[v], v).toBeTruthy();
      expect(NAME_OF[v], v).toMatch(/^[가-힣]$/);
      expect(NAME_OF[BASE_OF[v]], v).toMatch(/^[가-힣]$/);
    });
    STAGES.forEach((s) => s.makes.forEach((v) => expect(STICK_OF[v]).toBe(s.stick)));
  });

  test('한 단계 안에서 두 모음의 바탕 모음이 서로 다르다 (같으면 어느 쪽에 붙일지 가릴 수 없다)', () => {
    STAGES.forEach((s) => expect(new Set(s.makes.map((v) => BASE_OF[v])).size).toBe(2));
  });

  test('동물 6마리가 새 모음 6개와 하나씩 짝이다', () => {
    expect(ANIMALS.map((a) => a.letter).sort()).toEqual(STAGES.flatMap((s) => s.makes).sort());
  });

  test('한 판은 단계마다 붙이기 2번 + 고르기 2번이고, 정답이 그 단계 안의 모음이다', () => {
    const rounds = buildRounds();
    expect(rounds).toHaveLength(ROUNDS_TOTAL);
    STAGES.forEach((stage) => {
      const mine = rounds.filter((r) => r.stage === stage);
      expect(mine.map((r) => r.type)).toEqual(['make', 'make', 'choose', 'choose']);
      ['make', 'choose'].forEach((type) =>
        expect(mine.filter((r) => r.type === type).map((r) => r.target).sort()).toEqual([...stage.makes].sort()));
      mine.forEach((r) => expect(lettersOf(stage)).toContain(r.target));
    });
  });

  test('순서는 섞인다 (난수를 바꾸면 달라진다)', () => {
    const first = buildRounds(() => 0).map((r) => r.target).join('');
    const second = buildRounds(() => 0.99).map((r) => r.target).join('');
    expect(first).not.toBe(second);
  });
});

describe('모음 더하기 안내 문장', () => {
  test('막대 종류와 만들 모음을 말한다', () => {
    expect(S.addMake('ㅑ')).toBe('짧은 막대를 하나 더 붙여서 야를 만들어 보자!');
    expect(S.addMake('ㅑ')).toBe('짧은 막대를 하나 더 붙여서 야를 만들어 보자!');
    expect(S.addAsk('ㅛ')).toBe('막대가 세 개인 요를 찾아 줘!');
    expect(S.addRight('ㅐ')).toBe('애! 아에 막대를 더해서 애가 됐어!');
  });

  test('틀렸을 때는 만든(고른) 모음을 알려 주고 정답의 바탕 모음으로 안내한다', () => {
    expect(S.addMakeWrong('ㅕ', 'ㅑ')).toBe('이건 여야! 야는 아에 붙여 보자!');
    expect(S.addChooseWrong('ㅏ', 'ㅑ')).toBe('이건 아야. 야를 다시 찾아 보자!');
  });
});

describe('애·에는 소리로 구분되지 않아서 바탕 모음을 함께 말한다', () => {
  test('긴 막대 단계의 문제·오답 안내에 바탕 모음(아·어)이 들어간다', () => {
    expect(S.addMake('ㅔ')).toBe('어에 긴 막대를 하나 더 붙여서 에를 만들어 보자!');
    expect(S.addAsk('ㅐ')).toBe('아에 긴 막대를 더한 애를 찾아 줘!');
    expect(S.addAsk('ㅔ')).toBe('어에 긴 막대를 더한 에를 찾아 줘!');
    expect(S.addChooseWrong('ㅔ', 'ㅐ')).toBe('다른 글자야. 아에 긴 막대를 더한 애를 다시 찾아 보자!');
  });

  test('애와 에의 문제 문장은 서로 다르다', () => {
    expect(S.addAsk('ㅐ')).not.toBe(S.addAsk('ㅔ'));
    expect(S.addMake('ㅐ')).not.toBe(S.addMake('ㅔ'));
  });
});

describe('모음편 2권의 놀이 목록', () => {
  test('짝 맞추기 자리에 모음 더하기가 들어가고, 놀이는 8가지다', () => {
    expect(ACTIVITIES).toHaveLength(8);
    expect(ACTIVITY_KEYS).toContain('add');
    expect(ACTIVITY_KEYS).not.toContain('match');
  });
});
