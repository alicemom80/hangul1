// 글자 합치기(모음편 3권)에서 글자를 만들었을 때 함께 보여 줄 그림: 그 글자로 시작하는 낱말.
// 그림 파일은 public/images/pictures/<key>.webp (다른 권 동물 그림, 영어 앱 그림, 3D 이모지(MIT, 같은 폴더의 LICENSE 파일)를 같은 크기로 다듬어 둠).
// 이 권 동물(하마·나비·사자·고래·두더지·부엉이)과 스티커 동물은 따로 찾으므로 여기에는 없다. 소리만 있는 글자(느 므 흐 …)는 그림이 없다.

/** 글자 → { key: 그림 파일 이름, name: 낱말 } */
export const SYLLABLE_PICTURES = Object.freeze({
  가: { key: 'bag', name: '가방' },
  구: { key: 'cloud', name: '구름' },
  그: { key: 'picture', name: '그림' },
  기: { key: 'giraffe', name: '기린' },
  노: { key: 'notebook', name: '노트' },
  다: { key: 'squirrel', name: '다람쥐' },
  도: { key: 'donut', name: '도넛' },
  드: { key: 'drum', name: '드럼' },
  라: { key: 'llama', name: '라마' },
  로: { key: 'robot', name: '로봇' },
  리: { key: 'ribbon', name: '리본' },
  마: { key: 'garlic', name: '마늘' },
  모: { key: 'cap', name: '모자' },
  무: { key: 'ladybug', name: '무당벌레' },
  미: { key: 'meerkat', name: '미어캣' },
  바: { key: 'banana', name: '바나나' },
  버: { key: 'bus', name: '버스' },
  보: { key: 'boat', name: '보트' },
  브: { key: 'brachio', name: '브라키오사우루스' },
  비: { key: 'beaver', name: '비버' },
  서: { key: 'surfing', name: '서핑' },
  소: { key: 'cow', name: '소' },
  수: { key: 'watermelon', name: '수박' },
  스: { key: 'skunk', name: '스컹크' }, // 스티커의 스테고사우루스보다 짧고 쉬운 낱말
  시: { key: 'clock', name: '시계' },
  허: { key: 'herb', name: '허브' },
});

export const PICTURE_KEYS = Object.freeze([...new Set(Object.values(SYLLABLE_PICTURES).map((p) => p.key))]);
