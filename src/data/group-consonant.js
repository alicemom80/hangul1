// 자음편 묶음(1·2·3권). 사용자가 지도에서 고른 권의 자료를 내보낸다. 자세한 것은 groupFactory.js
import * as zoo1 from './zoo1.js';
import * as zoo2 from './zoo2.js';
import * as zoo3 from './zoo3.js';
import { makeGroup } from './groupFactory.js';

const group = makeGroup({
  key: 'consonant',
  label: '(자음편)',
  modules: { 1: zoo1, 2: zoo2, 3: zoo3 },
  mapBg: 'map-consonant',
  // 지도 그림(map-consonant.webp)에 푯말·글자·"누르기" 단추가 그려져 있다. 푯말마다 누르는 칸 [왼쪽, 위, 너비, 높이] (그림 픽셀)
  mapSize: { w: 1280, h: 800 },
  boxes: [[70, 135, 292, 317], [488, 70, 304, 320], [868, 138, 327, 314]],
});

export const {
  ACTIVITIES, ACTIVITY_KEYS, initialOf, VOLUME, ANIMALS, animalOf, STICKERS, stickerOf,
  MENU_PAGE_SIZE, VERSES, LINE_STARTS, LYRIC_END, SCENES, ELEPHANT_VERSE, LINES, GROUP,
} = group;
