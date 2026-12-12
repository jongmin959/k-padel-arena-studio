# K-Padel Arena Studio (Pickle 시안 2)

기존 `K-Padel Arena v3`(`k-padel-arena-pickle`)와 별도로 운영하는 두 번째 시안입니다.
하단 탭바 대신 **좌측 고정 레일**(모바일 78px · 와이드 210px)에 `매치 · 코트 · 리그 · 지점 · 일정 · 기록 · 관리`를 두었고, 기능은 v3와 같습니다.

- Live URL: https://k-padel-arena-studio.vercel.app
- 원본(건드리지 않는 앱): https://k-padel-arena-pickle.vercel.app

## 구성

- `index.html` — 앱 전체(HTML/CSS/JS 한 파일). 미니앱 `K-Padel Arena Studio (시안)`과 같은 소스입니다.
- `intro.m4a` · `intro-loop.webp` · `intro-poster.jpg` — 5초 인트로 영상/사운드
- `highlight.m4a` · `clip-loop.webp` · `clip-poster.jpg` — 피드 안 랠리 클립
- `highlight.mp4` — 클립 영상 마스터(앱에서는 사용하지 않음, 보관용). 인트로는 `intro.m4a`(영상+사운드)만 씁니다.

## 저장 방식

이 배포본은 **정적(static) 사이트**입니다. 데이터는 각 브라우저의 `localStorage`(`kpa3_*`)에 저장되고,
서버 공용 DB(`/api/state`)는 연결되어 있지 않습니다(`CLOUD_SYNC_ENABLED = false`).
원본 v3 웹은 Vercel Blob 공용 DB로 기기 간 실시간 공유를 하지만, 현재 Blob Advanced Operations
사용량이 무료 한도를 넘어(3.7K / 2K) 저장이 되지 않는 상태라 이 시안에는 붙이지 않았습니다.
필요해지면 `api/state.js`를 추가하고 `CLOUD_SYNC_ENABLED`를 `true`로 바꾸면 됩니다.

## 로그인

- 최고관리자 `김종민` / `1234`
- 시험용 일반회원 `Joe Kim` / `1029`

## 배포

GitHub `main` 브랜치에 푸시하면 Vercel 프로젝트 `k-padel-arena-studio`가 자동 배포합니다.
커밋 작성자는 `Jongmin Kim <jongmin959@gmail.com>`으로 유지하세요(Vercel이 다른 작성자의 푸시를 거부).
