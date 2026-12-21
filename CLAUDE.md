# CLAUDE.md

Claude Code가 이 저장소에서 작업할 때 따르는 안내서입니다.

## 1. 작업 규칙

**소통**

- 모든 답변·문서·코드 주석은 **한국어**로 작성합니다. 코드, 경로, 명령어는 원문 그대로 둡니다.
- 소스를 수정·생성하면 **IntelliJ에서 테스트를 실행하는 방법**을 함께 안내합니다 (README 11장).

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

- nova-api(Spring Cloud MSA)와 연동하는 **React + TypeScript 표준 프로젝트**입니다.
  새 프론트 프로젝트를 시작할 때 복사해서 쓰는 것이 목적이므로, **다른 프로젝트에 그대로 가져갈 수 있는 구조와 표준 기술**을 우선합니다.
- 기술: React 19, TypeScript 7, Vite 8, React Router 8, TanStack Query 5, Zustand 5, axios, React Hook Form + Zod, i18next, dayjs, Tailwind CSS 4, shadcn/ui 방식, oxlint, Prettier, Vitest + Testing Library + MSW.
- Node 24 LTS (`.nvmrc`).

## 3. 명령어

```
npm run dev            # 개발 서버 (3000, /api → 8080 프록시)
npm run verify         # 타입 + 린트 + 포맷 + 테스트
npm run build          # 운영 빌드
npm run test:run -- src/shared/utils/string.test.ts   # 파일 하나
docker compose up -d --build   # Docker로 실행 (nova-api 먼저 실행)
```

## 4. 구조와 규칙

- 폴더 구조·의존 방향: README 4장 (`app → pages → features → shared`, 역방향·순환 금지)
- 코드 규칙: `docs/conventions.md`
- 배포(Docker + nginx): `docs/deployment.md`. 환경 값은 실행할 때 `env.js`로 넣습니다 (`src/shared/config/env.ts`)
- nova-api 연동 규칙: `docs/api-integration.md`
  - 근거는 nova-api `docs/api-client-guide.md`입니다. 서버 규칙이 바뀌면 그 문서를 먼저 확인합니다.
  - 공통 타입(`NovaResponse` 등)은 nova-api `nova-core`와 1:1로 맞춥니다.
- 다국어: 4개 언어(ko·en·ja·zh) 번역 키가 모두 같아야 합니다 (`i18n.test.ts`가 검사).
  화면 문구는 직접 쓰지 않고 번역 키를 씁니다.
- 새 유틸·훅·컴포넌트를 추가하면 TSDoc 주석(`@example` 포함)과 테스트를 작성하고, README 8장 표에도 추가합니다.
