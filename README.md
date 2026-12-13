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

이 배포본은 이제 **Supabase 실시간 공용 DB**를 씁니다. `api/state.js`가 `public.kpa_app_state`
테이블의 `id = 'studio'` 행 하나에 `kpa3_*` 상태를 통째로 저장하고, 페이지는 5초마다 같은 행을 동기화합니다.
원본 v3 웹은 같은 테이블의 `id = 'v3'` 행을 쓰므로 **두 앱의 데이터는 서로 섞이지 않습니다**.
(이전에는 정적 사이트여서 `CLOUD_SYNC_ENABLED = false`였고, Vercel Blob 사용량 초과로 공용 저장이 막혀 있었습니다.)

## 환경변수 (Vercel)

- `SUPABASE_URL` = `https://beagzmohknwuydvknrbb.supabase.co`
- `SUPABASE_PUBLISHABLE_KEY` = Supabase publishable key (`sb_publishable_…`, 공개 가능한 키)
  - `kpa_app_state` 테이블은 RLS 정책으로 이 키의 조회·병합 저장만 허용합니다.
  - 나중에 secret/service_role 키를 Vercel에 넣으면 `api/state.js`가 그 키를 우선 사용합니다.

## 로그인

- 최고관리자 `김종민` / `1234`
- 시험용 일반회원 `Joe Kim` / `1029`

## 배포

GitHub `main` 브랜치에 푸시하면 Vercel 프로젝트 `k-padel-arena-studio`가 자동 배포합니다.
커밋 작성자는 `Jongmin Kim <jongmin959@gmail.com>`으로 유지하세요(Vercel이 다른 작성자의 푸시를 거부).
