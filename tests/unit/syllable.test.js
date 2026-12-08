// 글자 합치기(모음편 3권) 자료와 안내 문장을 확인한다.
import { describe, test, expect } from 'vitest';
import {
  CONSONANTS, VOWELS, ALL_SYLLABLES, compose, split, isBelow, blendText, choicesFor, roundSyllables, hasBingo, syllableTable,
} from '../../src/data/syllable.js';
import * as S from '../../src/audio/script.js';
import { SYLLABLE_PICTURES } from '../../src/data/syllablePictures.js';
import { existsSync } from 'node:fs';
import { ANIMALS, ACTIVITIES, VERSES, initialOf } from '../../src/data/zoo6.js';

describe('자음 + 모음 → 글자', () => {
  test('합치고 다시 나눌 수 있다 (받침 없음)', () => {
    expect(compose('ㄱ', 'ㅏ')).toBe('가');
    expect(compose('ㄷ', 'ㅜ')).toBe('두');
    expect(compose('ㅎ', 'ㅡ')).toBe('흐');
    expect(split('고')).toEqual({ cons: 'ㄱ', vowel: 'ㅗ' });
    expect(split('각')).toBeNull();
    ALL_SYLLABLES.forEach((s) => expect(compose(split(s).cons, split(s).vowel)).toBe(s));
  });

  test('없는 자모를 합치면 오류', () => {
    expect(() => compose('a', 'ㅏ')).toThrow();
  });

  test('아래에 붙는 모음은 ㅗ ㅜ ㅡ, 나머지는 옆에 붙는다', () => {
    expect(VOWELS.filter(isBelow)).toEqual(['ㅗ', 'ㅜ', 'ㅡ']);
  });

  test('글자는 자음 8 × 모음 6 = 48자이고 겹치지 않는다', () => {
    expect(ALL_SYLLABLES).toHaveLength(CONSONANTS.length * VOWELS.length);
    expect(new Set(ALL_SYLLABLES).size).toBe(48);
  });

  test('가나다 표: 모음 6줄 × 자음 8칸, 첫 줄은 가나다라마바사하이고 48자가 모두 들어간다', () => {
    const table = syllableTable();
    expect(table).toHaveLength(VOWELS.length);
    table.forEach((row) => expect(row).toHaveLength(CONSONANTS.length));
    expect(table[0].join('')).toBe('가나다라마바사하');
    expect(table.map((row) => row[0]).join('')).toBe('가거고구그기');
    expect(new Set(table.flat())).toEqual(new Set(ALL_SYLLABLES));
  });

  test('소리 이어 읽기: 자음 소리 → 모음 소리 → 글자', () => {
    expect(blendText('가')).toBe('그… 아… 가!');
    expect(blendText('두', false)).toBe('드… 우…');
  });
});

describe('문제 만들기', () => {
  test('보기 3개: 정답 + 자음만 다른 글자 + 모음만 다른 글자', () => {
    for (let i = 0; i < 30; i += 1) {
      const c = choicesFor('고');
      expect(c).toHaveLength(3);
      expect(new Set(c).size).toBe(3);
      expect(c).toContain('고');
      const others = c.filter((s) => s !== '고').map(split);
      expect(others.some((p) => p.vowel === 'ㅗ' && p.cons !== 'ㄱ')).toBe(true);
      expect(others.some((p) => p.cons === 'ㄱ' && p.vowel !== 'ㅗ')).toBe(true);
    }
  });

  test('한 판의 문제에는 동물 이름 첫 글자가 모두 들어가고 겹치지 않는다', () => {
    const letters = ANIMALS.map((a) => a.letter);
    const r = roundSyllables(letters, 8);
    expect(r).toHaveLength(8);
    expect(new Set(r).size).toBe(8);
    letters.forEach((l) => expect(r).toContain(l));
  });

  test('빙고: 가로·세로·대각선 한 줄이면 빙고', () => {
    expect(hasBingo(new Set([0, 1, 2]))).toBe(true);
    expect(hasBingo(new Set([2, 4, 6]))).toBe(true);
    expect(hasBingo(new Set([0, 1, 5]))).toBe(false);
  });
});

describe('글자와 함께 보여 주는 낱말 그림', () => {
  test('낱말은 그 글자로 시작하고, 3권 글자이며, 그림 파일이 있다', () => {
    Object.entries(SYLLABLE_PICTURES).forEach(([syl, p]) => {
      expect(ALL_SYLLABLES, syl).toContain(syl);
      expect(p.name.startsWith(syl), `${syl} ${p.name}`).toBe(true);
      expect(existsSync(new URL(`../../public/images/pictures/${p.key}.webp`, import.meta.url)), p.key).toBe(true);
    });
  });

  test('이 권 동물 글자와 겹치지 않는다 (동물이 먼저 나오므로 쓰이지 않는 그림이 생기지 않게)', () => {
    ANIMALS.forEach((a) => expect(SYLLABLE_PICTURES[a.letter], a.letter).toBeUndefined());
  });
});

describe('모음편 3권 자료', () => {
  test('동물 이름의 첫 글자가 이 권의 글자이고, 옆 결합 3마리 + 아래 결합 3마리다', () => {
    ANIMALS.forEach((a) => {
      expect(a.letter).toBe(a.first);
      expect(ALL_SYLLABLES).toContain(a.letter);
    });
    expect(ANIMALS.filter((a) => isBelow(split(a.letter).vowel))).toHaveLength(3);
  });

  test('절마다 t 가 동물 이름 첫 글자의 초성이다', () => {
    VERSES.forEach((v) => expect(initialOf(ANIMALS.find((a) => a.key === v.key).first)).toBe(v.t));
  });

  test('놀이는 노래방 + 글자 합치기 놀이 7가지', () => {
    expect(ACTIVITIES.map((a) => a.key)).toEqual(['song', 'combine', 'train', 'dial', 'listen', 'word', 'bingo', 'stones']);
  });

  test('안내 문장', () => {
    expect(S.makeAsk('고')).toBe('고를 만들어 보자!');
    expect(S.listenAsk('나')).toBe('느… 아… 무슨 글자일까?');
    expect(S.thisIs('도')).toBe('이건 도야!');
    expect(S.wordAsk('하마')).toBe('글자를 차례대로 놓아서 하마 이름을 만들어 줘!');
  });
});
