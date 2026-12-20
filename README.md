# 테모아 (TaleMoa) v5.7 — TRPG · 머더 미스터리 창작 및 온라인 플레이 플랫폼

> 이야기를 모아, 세계를 열다.

TRPG(7편)와 머더 미스터리(6편) 오리지널 시나리오 총 13편을 탐색·등록·보관(JSON 백업/복구)하고,
전용 5영역 세션 테이블(`play.html`)에서 장르 규칙에 맞춰 바로 플레이할 수 있는 브라우저 기반 웹 플랫폼입니다.
결제·로그인·유료 LLM API·개인정보 수집은 포함하지 않습니다.

## 파일 구성 (`public/`)
- `index.html`: 메인 시나리오 서고(검색·유형/장르/인원 1~10인/방식 필터·정렬·등록·보관함 JSON 백업/복구) (`v5.7`)
- `play.html`: 전용 5영역 세션 테이블 (TRPG 3D 다면체 주사위·성공/실패 분기·유저별 턴 순환 / 머더 미스터리 주사위 없는 단서·심문·추궁·지목)
- `about.html`: 서비스 주요 기능·저장 범위·개인정보 비수집·자료 출처 및 한계 안내 페이지
- `style.css` / `play.css` / `vtt.css`: Nocturnal Tabletop Archive 테마 및 320 CSS px 반응형·접근성 스타일
- `app.js`: 서고 검색·분류·정렬·입력 검증·`localStorage` 저장·JSON 백업/검사/미리보기 복구
- `play.js`: TRPG 분기 진행·유저별 턴 순서 순환·GM 전용 드로어·머더 미스터리 추리 진행
- `dice3d.js`: 순수 Canvas 60fps 3D 다면체 주사위 엔진 (`d4·d6·d8·d10/d100·d12·d20`)
- `stories.js`: 오리지널 시나리오 13편 전용 분기·단서·용의자·멀티 엔딩 데이터
- `sfx.js`: 외부 오디오 파일 없이 Web Audio API로 합성한 나무 테이블 주사위 굴림음·빗소리·UI 효과음
- `room.js`: 실시간 파티 방 목록 및 자동 정리 연동
- `.nojekyll`: GitHub Pages 정적 파일 서빙용 빈 파일
- `README.md`: 실행·공개·저장 범위·출처 및 한계 안내

## 실행 및 공개 방법
- **공개 주소 (GitHub Pages)**: `https://studio-qwapqwap.github.io/talemoa/`
- **로컬 실행**: `public/` 폴더에서 정적 서버를 실행합니다.
  - Python: `python -m http.server 8080` 실행 후 `http://localhost:8080/` 접속
  - Node: `npx serve .` 또는 실습 `server.mjs` 활용
  - `file://`로 직접 열면 브라우저 정책에 따라 `localStorage` 대신 JSON 파일 백업·복구 경로로 동작합니다.

## 저장 범위와 JSON 이동
- 저장 키: `talemoa-w5:scenarios:v1` (JSON 백업 스키마: `app: "talemoa-scenarios"`, `schemaVersion: 1`)
- 같은 출처(프로토콜·호스트·포트)의 같은 브라우저 프로필에서만 유지됩니다.
- 다른 주소·기기로 이동할 때는 보관함에서 JSON 백업을 내려받아 대상 주소에서 검사·미리보기·적용·저장하세요.

## 자료 출처와 개인정보 원칙
- 기본 시나리오 13편(TRPG 7편·머더 미스터리 6편)은 직접 창작한 오리지널 가상 자료이며, 외부 API·유료 에셋을 사용하지 않았습니다.
- 웹폰트(`Noto Serif KR`·`Pretendard`, SIL OFL) 외 모든 그래픽·3D 주사위·효과음은 자체 코드로 구현했습니다.
- 실명·연락처·이메일·비밀번호·개인 API 키 등 민감한 개인정보를 수집하거나 저장하지 않습니다.

## 남은 한계 및 미확인 범위
- 별도 백엔드 DB 미연동 환경에서는 동일 브라우저 다중 탭(`BroadcastChannel` + `localStorage`) 기준 실시간 방 동기화로 동작합니다.
- 로그인·다중 기기 자동 동기화·스크린리더(NVDA/VoiceOver)·실물 모바일 기기 테스트는 미확인 범위입니다.
