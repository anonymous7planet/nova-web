# CLAUDE.md

Claude Code가 이 저장소에서 작업할 때 따르는 안내서입니다.

## 1. 작업 규칙

**소통**

- 모든 답변·문서·코드 주석은 **한국어**로 작성합니다. 코드, 경로, 명령어는 원문 그대로 둡니다.
- 소스를 수정·생성하면 **IntelliJ에서 테스트를 실행하는 방법**을 함께 안내합니다 (README "IntelliJ 설정").

**Git**

- **커밋하기 전에 항상 사용자에게 묻습니다.**
- `main`에 직접 커밋하지 않습니다. 작업마다 **새 브랜치 → push → PR**로 진행합니다.
- PR을 만들면 사용자에게 확인을 요청합니다. 머지는 사용자가 합니다.
- 커밋 메시지 형식 (Type: `Feat`, `Fix`, `Refactor`, `Chore`, `Docs`, `Test`, commitlint가 검사):
  ```
  [Type] 한국어 요약

  - 변경 내용 불릿
  ```
- PR 본문은 한국어로 작성하고 `.github/pull_request_template.md` 항목을 따릅니다.

**테스트**

- 코드를 바꿀 때마다 **Vitest 테스트를 함께 작성**하고 같은 커밋에 넣습니다.
- PR 전에 `npm run verify`와 `npm run build`가 통과해야 합니다 (CI와 같음).

**보안**

- 비밀 값(비밀번호·키·토큰)은 코드·`.env`·화면·로그에 넣거나 출력하지 않습니다.
- `VITE_*` 값은 브라우저에 그대로 노출됩니다. 비밀 값을 넣지 않습니다.

## 2. 프로젝트 개요

- **Nova 서비스(친구 찾기·맞선 매칭)를 알리는 광고(소개) 사이트**입니다.
  - 화면: 소개(`/`), 만남 방식(`/how`), 앱 소개(`/app`), 공지(`/notices`), FAQ(`/faq`), 1:1 문의·답변 확인(`/inquiry`), 오류, 없는 주소 (목록: README "화면 목록")
  - 공지·팝업·FAQ·문의는 로그인 없이 **nova-api(Spring Cloud MSA)**를 호출합니다.
  - 기획: nova-api `docs/planning/` (`friend-mode.md`, `nova-screen-spec-web.pdf`)
  - **PC 웹을 기준**으로 만들고, 휴대폰에서도 보이게 반응형으로 합니다.
  - 로그인·회원가입 같은 회원 기능은 없습니다. 회원 기능이 있는 표준 템플릿은 `anonymous7planet/react-web-template` 저장소에 있습니다.
- 광고 문구는 **확인된 사실만** 씁니다. 없는 기능·수치·후기를 지어내지 않고, "100% 보장" 같은 과장 표현은 쓰지 않습니다.
- 소개 페이지는 빌드할 때 HTML로 미리 만듭니다(`src/prerender.tsx`). 홈 화면은 그릴 때 `window` 같은 브라우저 전용 값을 쓰지 않습니다.
- 기술: React 19, TypeScript 7, Vite 8, React Router 8, TanStack Query 5, Zustand 5, axios, React Hook Form + Zod, i18next, dayjs, Tailwind CSS 4, shadcn/ui 방식, oxlint, Prettier, Vitest + Testing Library + MSW, Playwright.
- Node 24 LTS (`.nvmrc`).

## 3. 명령어

```
npm run dev            # 개발 서버 (3000, /api → 8080 프록시)
npm run verify         # 타입 + 린트 + 포맷 + 테스트
npm run build          # 운영 빌드 (소개 페이지 프리렌더 포함)
npm run e2e            # E2E (내 PC에서만, CI에서는 돌리지 않음)
npm run icons          # 로고로 아이콘·링크 미리보기 그림 만들기
npm run test:run -- src/shared/utils/string.test.ts   # 파일 하나
docker compose up -d --build   # Docker로 실행 (nova-api 먼저 실행)
```

## 4. 구조와 규칙

- 폴더 구조·의존 방향: README "폴더 구조" (`app → pages → features → shared`, 역방향·순환 금지)
  - 기능은 `features/{기능}`에 둡니다 (지금: `notice`, `display`, `faq`, `inquiry`).
- 코드 규칙: `docs/conventions.md`
- 배포(Docker + nginx): `docs/deployment.md`. 환경 값은 실행할 때 `env.js`로 넣습니다 (`src/shared/config/env.ts`)
- nova-api 연동 규칙: `docs/api-integration.md`
  - 근거는 nova-api `docs/api-client-guide.md`입니다. 서버 규칙이 바뀌면 그 문서를 먼저 확인합니다.
  - 공통 타입(`NovaResponse` 등)은 nova-api `nova-core`와 1:1로 맞춥니다.
- 다국어: 4개 언어(ko·en·ja·zh) 번역 키가 모두 같아야 합니다 (`i18n.test.ts`가 검사).
  화면 문구는 직접 쓰지 않고 번역 키를 씁니다.
- 새 유틸·훅·컴포넌트를 추가하면 TSDoc 주석(`@example` 포함)과 테스트를 작성하고, README "공통 유틸·훅·UI" 표에도 추가합니다.

## 기획서

- 화면기획서와 기획 문서는 nova-api 저장소 `docs/planning/`에 있습니다. 화면을 만들거나 바꾸기 전에 먼저 확인합니다.
  - 화면기획서: `nova-screen-spec-app.pdf`(앱), `nova-screen-spec-admin.pdf`(관리자), `nova-screen-spec-web.pdf`(광고 사이트)
  - 규칙: `friend-mode.md`, 화면 흐름: `friend-mode-screens.md`
- 최신본은 nova-api `main`에 있습니다. 아직 합치지 않은 수정은 nova-api의 열린 PR에서 확인합니다.
- "신규·제안", "변경 예정" 표시는 아직 구현하지 않은 내용입니다.
