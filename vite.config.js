import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { offlineServiceWorker } from './scripts/sw-plugin.mjs';
import { VOLUME_IDS, volumeId, dataFileUrl, volumeMeta, otherVolumeFiles } from './scripts/volume.mjs';

// 여러 앱이 함께 쓰는 코드 폴더
// GitHub 빌드: 앱 옆의 ../공통 / 내 컴퓨터: 어린이 앱 개발/공용/공통
const COMMON_CANDIDATES = ['../공통', '../../../공용/공통'];
const COMMON_DIR = COMMON_CANDIDATES
  .map((p) => fileURLToPath(new URL(p, import.meta.url)))
  .find((dir) => existsSync(dir));
if (!COMMON_DIR) throw new Error(`공통 폴더를 찾지 못했어요: ${COMMON_CANDIDATES.join(', ')}`);

// 몇 권을 만들지: 환경변수 VOLUME (1·2·3, 없으면 1). 앱 코드의 '@권자료' 가 그 권의 data/zoo<권>.js 가 된다.
const VOLUME = volumeId();
const DATA_URL = dataFileUrl(VOLUME);
const data = Object.fromEntries(await Promise.all(
  VOLUME_IDS.map(async (id) => [id, await import(dataFileUrl(id).href)]),
));
// animals 에는 스티커 동물까지 넣는다 (다른 권의 스티커 그림도 이 권 빌드에서는 뺀다)
const asInfo = (id) => ({ volume: data[id].VOLUME, animals: data[id].STICKERS });
const volumeInfo = data[VOLUME].VOLUME;
// 빌드 결과에서 뺄, 다른 권에만 쓰이는 파일
const otherFiles = otherVolumeFiles(asInfo(VOLUME), VOLUME_IDS.filter((id) => id !== VOLUME).map(asInfo));

export default defineConfig({
  // GitHub Pages는 https://계정.github.io/저장소이름/ 아래에서 열리므로 상대 경로로 묶는다.
  base: './',
  resolve: { alias: { '@공통': COMMON_DIR, '@권자료': fileURLToPath(DATA_URL) } },
  // 개발 서버는 기본으로 프로젝트 밖 파일을 못 읽으므로 공통 폴더를 허용한다
  server: { port: 5173, fs: { allow: ['.', COMMON_DIR] } },
  // 빌드할 때 제목·홈 화면 이름을 그 권에 맞추고, 오프라인 저장 파일(sw.js)을 만든다
  plugins: [volumeMeta(volumeInfo, otherFiles), offlineServiceWorker()],
  test: {
    include: ['tests/unit/**/*.test.js'],
  },
});
