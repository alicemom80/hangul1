// 음성 목록: 앱이 할 수 있는 모든 말 → 녹음 파일 이름.
// 녹음 파일은 public/audio/voice/<id>.mp3 로 넣는다. 파일이 없으면 브라우저 기본 음성으로 읽는다.
// 사람이 보는 목록: docs/음성 목록.md (npm run voice:list 로 다시 만든다)
import * as S from './script.js';
import { MISSIONS } from '../app/playtime.js';
import { ANIMALS, STICKERS, ACTIVITIES } from '@권자료';
import { NAME_OF, STAGES, lettersOf } from '../data/vowelPath.js';
import { NAME_OF as ADD_NAME_OF, STAGES as ADD_STAGES, lettersOf as addLettersOf } from '../data/vowelAdd.js';
import { ALL_SYLLABLES } from '../data/syllable.js';
import { SYLLABLE_PICTURES } from '../data/syllablePictures.js';

const line = (group, id, text) => ({ group, id, text });

/** 모음 길 찾기(모음편)의 대사: 모음마다 문제·정답·오답 */
function pathLines() {
  if (!ACTIVITIES.some((a) => a.key === 'path')) return [];
  const g = '모음 길 찾기';
  const sides = STAGES.flatMap((s) => Object.values(s.sides));
  const all = STAGES.flatMap(lettersOf);
  return [
    ...sides.map((v) => line(g, `path-make-${NAME_OF[v]}`, S.pathMake(v))),
    ...all.map((v) => line(g, `path-ask-${NAME_OF[v]}`, S.pathAsk(v))),
    ...all.map((v) => line(g, `path-right-${NAME_OF[v]}`, S.pathRight(v))),
    ...STAGES.flatMap((s) => Object.values(s.sides).flatMap((made) => Object.values(s.sides)
      .filter((t) => t !== made).map((t) => line(g, `path-make-wrong-${NAME_OF[made]}-${NAME_OF[t]}`, S.pathMakeWrong(made, t))))),
    ...STAGES.flatMap((s) => lettersOf(s).flatMap((picked) => lettersOf(s)
      .filter((t) => t !== picked).map((t) => line(g, `path-choose-wrong-${NAME_OF[picked]}-${NAME_OF[t]}`, S.pathChooseWrong(picked, t))))),
  ];
}

/** 모음 더하기(모음편 2권)의 대사: 만들 모음마다 문제·정답, 그리고 같은 단계 안의 오답 */
function addLines() {
  if (!ACTIVITIES.some((a) => a.key === 'add')) return [];
  const g = '모음 더하기';
  const makes = ADD_STAGES.flatMap((s) => s.makes);
  const lines = [
    ...makes.map((v) => line(g, `add-make-${ADD_NAME_OF[v]}`, S.addMake(v))),
    ...makes.map((v) => line(g, `add-ask-${ADD_NAME_OF[v]}`, S.addAsk(v))),
    ...makes.map((v) => line(g, `add-right-${ADD_NAME_OF[v]}`, S.addRight(v))),
    ...ADD_STAGES.flatMap((s) => s.makes.flatMap((made) => s.makes
      .filter((t) => t !== made).map((t) => line(g, `add-make-wrong-${ADD_NAME_OF[made]}-${ADD_NAME_OF[t]}`, S.addMakeWrong(made, t))))),
    ...ADD_STAGES.flatMap((s) => addLettersOf(s).flatMap((picked) => s.makes
      .filter((t) => t !== picked).map((t) => line(g, `add-choose-wrong-${ADD_NAME_OF[picked]}-${ADD_NAME_OF[t]}`, S.addChooseWrong(picked, t))))),
  ];
  // 긴 막대 단계(ㅐ ㅔ)의 "고르기 오답"은 무엇을 골랐든 같은 말이라, 같은 문장은 한 번만 둔다
  const seen = new Set();
  return lines.filter((l) => !seen.has(l.text) && seen.add(l.text));
}

/** 글자 합치기(모음편 3권)의 대사: 글자 48자마다 문제·이어 읽기, 동물마다 이름 완성 */
function syllableLines() {
  if (!ACTIVITIES.some((a) => a.key === 'combine')) return [];
  const g = '글자 합치기';
  return [
    ...ALL_SYLLABLES.flatMap((s) => [
      line(g, `syl-make-${s}`, S.makeAsk(s)),
      line(g, `syl-find-${s}`, S.findAsk(s)),
      line(g, `syl-listen-${s}`, S.listenAsk(s)),
      line(g, `syl-blend-${s}`, S.blendLine(s)),
      line(g, `syl-this-${s}`, S.thisIs(s)),
      line(g, `syl-stone-${s}`, S.stonesAsk(s)),
    ]),
    line(g, 'syl-try-again', S.TRY_AGAIN),
    line(g, 'syl-listen-again', S.LISTEN_AGAIN),
    ...ANIMALS.flatMap((a) => [line(g, `word-ask-${a.key}`, S.wordAsk(a.name)), line(g, `word-done-${a.key}`, S.wordDone(a.name))]),
    line(g, 'bingo-done', S.BINGO_DONE),
    line(g, 'dial-hint', S.DIAL_HINT),
    line(g, 'dial-done', S.DIAL_DONE),
    line(g, 'stones-done', S.STONES_DONE),
    line(g, 'train-hint', S.TRAIN_ASK_HINT),
    // 글자와 함께 보여 주는 낱말 그림의 이름 (스티커 이름과 같은 것은 이미 name-* 로 녹음되어 있다)
    ...Object.values(SYLLABLE_PICTURES)
      .filter((p) => !STICKERS.some((a) => a.name === p.name))
      .map((p) => line(g, `pic-${p.key}`, p.name)),
  ];
}

function build() {
  return [
    line('시작·메뉴', 'greeting', S.GREETING),
    line('시작·메뉴', 'menu-ask', S.MENU_ASK),
    ...ACTIVITIES.map((a) => line('시작·메뉴', `menu-${a.key}`, a.name)),

    line('노래방', 'song-intro', S.SONG_INTRO),
    line('노래방', 'song-end', S.SONG_END),

    line('그림 퍼즐', 'puzzle-ask', S.PUZZLE_ASK),
    line('그림 퍼즐', 'puzzle-wrong', S.PUZZLE_WRONG),
    ...ANIMALS.map((a) => line('그림 퍼즐', `puzzle-done-${a.key}`, S.puzzleDone(a.name))),

    ...ANIMALS.map((a) => line('소리 맞히기', `sound-ask-${a.key}`, S.soundAsk(S.soundCue(a)))),
    line('소리 맞히기', 'sound-retry', S.SOUND_RETRY),
    ...ANIMALS.map((a) => line('소리 맞히기', `sound-right-${a.key}`, S.soundRight(a.name))),

    ...ANIMALS.map((a) => line('박수 놀이', `clap-ask-${a.key}`, S.clapAsk(a.name))),
    line('박수 놀이', 'clap-hint', S.CLAP_HINT),
    ...ANIMALS.map((a) => line('박수 놀이', `clap-done-${a.key}`, S.clapDone(a.name))),

    line('짝 맞추기', 'match-ask', S.MATCH_ASK),
    line('짝 맞추기', 'match-miss', S.MATCH_MISS),
    ...ANIMALS.map((a) => line('짝 맞추기', `match-found-${a.key}`, S.matchFound(a.name))),

    line('이름표 붙이기', 'tag-ask', S.TAG_ASK),
    line('이름표 붙이기', 'tag-wrong', S.TAG_WRONG),
    ...ANIMALS.map((a) => line('이름표 붙이기', `tag-right-${a.key}`, S.tagRight(a.name))),

    ...ANIMALS.map((a) => line('글자 쓰기', `write-ask-${a.key}`, S.writeAsk(a))),
    line('글자 쓰기', 'write-start-hint', S.WRITE_START_HINT),
    line('글자 쓰기', 'write-hint', S.WRITE_HINT),
    ...ANIMALS.map((a) => line('글자 쓰기', `write-done-${a.key}`, S.writeDone(a))),

    line('빈칸 채우기', 'blank-ask', S.BLANK_ASK),
    line('빈칸 채우기', 'blank-wrong', S.BLANK_WRONG),
    ...ANIMALS.map((a) => line('빈칸 채우기', `blank-right-${a.key}`, S.blankRight(a))),

    ...pathLines(),
    ...addLines(),
    ...syllableLines(),

    ...STICKERS.map((a) => line('동물·스티커', `name-${a.key}`, a.name)),
    ...S.PRAISE.map((p, i) => line('칭찬', `praise-${i + 1}`, p)),
    ...STICKERS.flatMap((a) => [
      line('동물·스티커', `sticker-${a.key}`, S.stickerLine(a.name, true)),
      line('동물·스티커', `sticker-again-${a.key}`, S.stickerLine(a.name, false)),
    ]),
    ...Array.from({ length: STICKERS.length + 1 }, (_, n) => line('동물·스티커', `book-${n}`, S.bookCount(n))),
    line('동물·스티커', 'not-met', S.NOT_MET),

    line('시간·잠금', 'warn-1min', S.WARN_TEXT),
    ...MISSIONS.map((m, i) => line('시간·잠금', `lock-${i + 1}`, S.lockLine(m))),
    line('시간·잠금', 'unlock', S.UNLOCK_TEXT),
  ];
}

export const VOICE_LINES = Object.freeze(build().map(Object.freeze));
const ID_BY_TEXT = new Map(VOICE_LINES.map((l) => [l.text, l.id]));

/** 문장 → 녹음 파일 이름 (목록에 없으면 null) */
export const voiceIdOf = (text) => ID_BY_TEXT.get(text) ?? null;
