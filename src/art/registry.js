// 그림 목록: 이름 → 파일 위치. 그림을 바꿀 때는 public/images 안의 파일만 같은 이름으로 바꾸면 된다.

import { STICKERS, VOLUME } from '@권자료';

const BASE = `${import.meta.env.BASE_URL}images/`;

// 그려 둔 캐릭터 (webp): 이 권의 동물 친구들과 스티커 동물(권 자료의 STICKERS, 파일 이름 = 동물 key) + 코끼리 자세 8개
const CHARACTERS = [
  ...STICKERS.map((a) => a.key),
  'elephant-idle', 'elephant-hands', 'elephant-ask', 'elephant-cheer', 'elephant-wave', 'elephant-sleepy', 'elephant-clap', 'elephant-listen',
];
const ICONS_SVG = ['lock'];
const ICONS_WEBP = ['back', 'check', 'close', 'home', 'play', 'settings', 'speaker', 'star']; // 쿠니네 앱과 같은 동그란 버튼 그림
const BACKGROUNDS = [...new Set([
  'savanna-base', 'night-base', // 시작·보상·스티커북 / 잠금 화면
  VOLUME.songBg, // 노래 배경은 권마다 다르다 (song-bg, song-bg-2, song-bg-3)
  ...(VOLUME.mapBg ? [VOLUME.mapBg] : []), // 자음편 묶음 앱의 권 고르기 지도
  'menu-bg', 'puzzle-bg', 'sound-bg', 'clap-bg', 'match-bg', 'tag-bg',
])];
const PROPS = ['card-back', 'card-front', 'tag', 'sign', 'slot', 'cloud', 'tree', 'bush', 'pond', 'acorn1', 'acorn2', 'note1', 'note2',
  'flowers', 'fence', 'rock', 'iceberg', 'honeypot', 'trunk', // 2·3권 노래 장면 소품
  'menu-frame', 'menu-song', 'menu-puzzle', 'menu-sound', 'menu-clap', 'menu-match', 'menu-tag'];

const KINDS = {
  character: { dir: 'characters', names: CHARACTERS, webp: CHARACTERS },
  icon: { dir: 'icons', names: [...ICONS_SVG, ...ICONS_WEBP], webp: ICONS_WEBP },
  background: { dir: 'backgrounds', names: BACKGROUNDS, webp: BACKGROUNDS },
  prop: { dir: 'props', names: PROPS, webp: PROPS },
};

/** 그림 파일 주소. 목록에 없는 이름이면 바로 오류를 내서 오타를 빨리 찾는다. */
export function artUrl(kind, name) {
  const group = KINDS[kind];
  if (!group) throw new Error(`[art] 없는 그림 종류입니다: ${kind}`);
  if (!group.names.includes(name)) throw new Error(`[art] 없는 그림입니다: ${kind}/${name}`);
  return `${BASE}${group.dir}/${name}.${group.webp.includes(name) ? 'webp' : 'svg'}`;
}

/** 모든 그림 주소 */
export const allArtUrls = () =>
  Object.keys(KINDS).flatMap((kind) => KINDS[kind].names.map((name) => artUrl(kind, name)));
