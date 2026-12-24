<div align="center">

# 🪐 nova-web

**React + TypeScript 표준 프로젝트**

[nova-api](https://github.com/anonymous7planet/nova-api)와 연동하는 웹 프론트 · 새 프로젝트의 시작 템플릿

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Node](https://img.shields.io/badge/Node-24_LTS-5FA04E?logo=nodedotjs&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)

</div>

> [!TIP]
> 백엔드 개발자를 위해 낯선 용어는 **☕ Spring에서 비슷한 것**에 빗대어 설명합니다.

---

## 📑 목차

- 🚀 [빠른 시작](#-빠른-시작) — 로컬에서 실행하기
- 🧰 [기술 구성](#-기술-구성) — 쓰는 라이브러리
- ⌨️ [명령어](#️-명령어) — `npm run ...`
- 📁 [폴더 구조](#-폴더-구조) — 어디에 뭘 두나
- ⚙️ [환경 변수](#️-환경-변수) — `.env` 파일
- 🐳 [Docker 배포](#-docker-배포) — 이미지·nginx
- 🔌 [nova-api 연동](#-nova-api-연동) — API 호출·토큰
- 🌐 [다국어](#-다국어-i18n) — ko·en·ja·zh
- 🌗 [테마 (다크 모드)](#-테마-다크-모드) — 밝게·어둡게
- 📱 [앱으로 설치 (PWA)](#-앱으로-설치-pwa) — 홈 화면에 추가
- ⚡ [성능](#-성능) — Lighthouse 점수·적용한 방법
- 🧩 [공통 유틸·훅·UI](#-공통-유틸훅ui) — 가져다 쓰는 코드
- 🧪 [테스트](#-테스트) — Vitest·MSW
- 📝 [코드 규칙·Git](#-코드-규칙git) — 커밋 형식
- 💡 [IntelliJ 설정](#-intellij-설정) — 편집기 설정
- 📦 [새 프로젝트로 가져가기](#-새-프로젝트로-가져가기) — 템플릿 사용법

📚 자세한 문서: [연동 상세](docs/api-integration.md) · [코드 규칙](docs/conventions.md) · [배포 상세](docs/deployment.md)

---

## 🚀 빠른 시작

> [!NOTE]
> Windows + IntelliJ 기준입니다.

### 🗺️ 한눈에 보기

| 언제                       | 할 일                               |
| -------------------------- | ----------------------------------- |
| 🆕 처음 한 번              | ① → ② → ③ → ④                       |
| 🔁 매번                    | ⑤ 백엔드 → ⑥ `npm run dev` → ⑦ 접속 |
| 📥 `package.json`이 바뀌면 | ③ `npm install` 다시                |

### ① Node.js 설치 · 🆕 처음 한 번

<https://nodejs.org> 에서 **24 LTS**를 설치하고 확인합니다.

```bash
node -v
```

`v24.x.x`가 나오면 성공 ✅

### ② 프로젝트 받기 · 🆕 처음 한 번

```bash
git clone https://github.com/anonymous7planet/nova-web.git
```

IntelliJ에서 **File → Open** → `nova-web` 폴더

### ③ 의존성 설치 · 🆕 처음 한 번

IntelliJ 아래 **Terminal** 탭에서 실행합니다.

```bash
npm install
```

|  ⏱️ 시간   | 💾 용량  |
| :--------: | :------: |
| 30초 ~ 2분 | 약 320MB |

> [!TIP]
> ☕ Maven이 의존성 jar를 내려받는 것과 같습니다.
> 다만 `~/.m2` 한 곳이 아니라 프로젝트마다 `node_modules` 폴더에 저장됩니다.

<details>
<summary>💬 더 알아 두면 좋은 것</summary>

- `node_modules`는 git에 올라가지 않습니다. 지워도 `npm install`로 다시 만들 수 있습니다.
- `package-lock.json`과 **똑같은 버전**으로 설치하려면 `npm ci`를 씁니다. (CI 방식)
- 설치가 느리면 백신 실시간 검사가 원인인 경우가 많습니다. 프로젝트 폴더를 검사 예외로 넣으세요.

</details>

### ④ 환경 값 넣기 · 🆕 처음 한 번

프로젝트 맨 위에 `.env.development.local` 파일을 만들고 한 줄을 넣습니다.

```bash
VITE_NOVA_SECRET=백엔드에서_받은_값
```

> [!IMPORTANT]
> nova-api 설정 저장소(`nova-api-config`)의 `nova.security.client-header-value`와 같은 값입니다.
> 이 파일은 git에 올라가지 않습니다.

### ⑤ 백엔드 실행 · 🔁 매번

1. 🐳 Docker로 MySQL·Redis·Kafka 실행
2. ☕ IntelliJ에서 nova-api 서비스를 순서대로 실행
   1. config
   2. discovery
   3. system
   4. notification
   5. auth
   6. **gateway (8080)**

자세한 방법: nova-api `CLAUDE.md` 4장

### ⑥ 개발 서버 실행 · 🔁 매번

```bash
npm run dev
```

또는 `package.json`을 열고 `"dev"` 왼쪽 ▶ 클릭

### ⑦ 브라우저 접속

👉 <http://localhost:3000> → 로그인 화면이 나오면 성공 🎉

### 🔀 요청 흐름

```mermaid
flowchart TD
  B[🖥️ 브라우저<br/>:3000] -->|/api 요청| V[⚡ Vite 개발 서버]
  V -->|넘겨줌| G[🚪 게이트웨이<br/>:8080]
  G --> S[☕ 서비스들]
```

개발 서버가 `/api/**` 요청을 게이트웨이로 넘겨줍니다(프록시).
브라우저 입장에서는 같은 주소라 **CORS 설정이 필요 없습니다.**

### 🆘 자주 생기는 문제

<details>
<summary>❌ 로그인하면 "네트워크 연결을 확인해 주세요"</summary>

게이트웨이(8080)가 꺼져 있습니다. → ⑤ 확인

</details>

<details>
<summary>❌ 403 <code>COMMON-403-00</code></summary>

`X-Nova-Secret` 값이 없거나 틀립니다. → ④ 확인 후 `npm run dev` 다시 실행

</details>

<details>
<summary>❌ 3000 포트를 이미 사용 중</summary>

`.env.development.local`에 한 줄 추가:

```bash
VITE_DEV_PORT=3001
```

</details>

<details>
<summary>❌ <code>npm</code>을 찾을 수 없음</summary>

Node 설치 후 터미널을 다시 열지 않았습니다. → IntelliJ 다시 시작

</details>

<details>
<summary>❌ <code>.env</code> 값을 바꿨는데 반영이 안 됨</summary>

`.env*` 파일은 시작할 때만 읽습니다. → 개발 서버를 껐다가 다시 실행

</details>

---

## 🧰 기술 구성

| 기술                         | ☕ Spring 비유    |
| ---------------------------- | ----------------- |
| 🧱 **React 19** (UI)         | 화면(View)        |
| 🔷 **TypeScript 7**          | Java              |
| ⚡ **Vite 8** (빌드)         | Gradle            |
| 📦 **npm** (패키지)          | Maven             |
| 🧭 **React Router 8**        | `@RequestMapping` |
| 📡 **axios** (API 호출)      | `RestClient`      |
| 🗄️ **TanStack Query 5**      | `@Cacheable`      |
| 🧠 **Zustand 5** (전역 상태) | 싱글톤 빈         |
| 📝 **Hook Form + Zod**       | `@Valid`          |
| 🌐 **i18next** (다국어)      | `MessageSource`   |
| 📅 **dayjs** (날짜)          | `java.time`       |
| 🔍 **oxlint** (린트)         | Checkstyle        |
| ✨ **Prettier** (포맷)       | 코드 포매터       |
| 🧪 **Vitest** (테스트)       | JUnit 5           |
| 🎭 **MSW** (가짜 API)        | WireMock          |

그 밖에: 🎨 Tailwind CSS 4 (스타일) · 🧩 shadcn/ui (UI 부품) · 🔔 sonner (알림) · 🪝 Husky + commitlint (커밋 검사)

<details>
<summary>🤔 왜 ESLint가 아니라 oxlint인가요?</summary>

- Vite 공식 템플릿의 기본값이 **TypeScript 7 + oxlint**입니다.
- ESLint의 TypeScript 플러그인은 아직 TypeScript 6.0까지만 지원합니다.
- oxlint는 ESLint 규칙(react-hooks, import 등)을 그대로 지원하고 훨씬 빠릅니다.

</details>

---

## ⌨️ 명령어

### 자주 쓰는 것

| 명령어              | 하는 일                       |
| ------------------- | ----------------------------- |
| ▶️ `npm run dev`    | 개발 서버 실행                |
| ✅ `npm run verify` | PR 전 전체 검사               |
| 🧪 `npm test`       | 테스트 (저장하면 자동 재실행) |
| 🏗️ `npm run build`  | 운영 빌드 → `dist/`           |

<details>
<summary>📋 전체 명령어 보기</summary>

| 명령어                  | 하는 일                          |
| ----------------------- | -------------------------------- |
| `npm run preview`       | 빌드 결과 미리 보기              |
| `npm run typecheck`     | 타입 검사만                      |
| `npm run lint`          | 린트 검사                        |
| `npm run lint:fix`      | 린트 자동 수정                   |
| `npm run format`        | 코드 정렬                        |
| `npm run format:check`  | 정렬 검사만                      |
| `npm run test:run`      | 테스트 한 번 실행                |
| `npm run test:coverage` | 테스트 + 커버리지                |
| `npm run e2e`           | E2E 테스트 (내 PC에서만)         |
| `npm run e2e:ui`        | E2E를 화면으로 보며 실행         |
| `npm run e2e:install`   | E2E용 브라우저 설치 (처음 한 번) |
| `npm run icons`         | 로고로 앱 아이콘 PNG 만들기      |

`verify` = 타입 검사 + 린트 + 포맷 검사 + 테스트

</details>

> [!NOTE]
> CI(`.github/workflows/ci.yml`)는 `verify`와 `build`를 실행합니다.

---

## 📁 폴더 구조

**기능(feature) 단위**로 나눕니다. (표는 `src/` 아래, 배포 설정은 맨 위 `docker/`)

| 폴더·파일      | 역할                         |
| -------------- | ---------------------------- |
| 🚪 `main.tsx`  | 시작점 (Spring의 main)       |
| 🎨 `index.css` | 전역 스타일·색 토큰(테마)    |
| 🧩 `app/`      | 앱 조립 (라우터·레이아웃)    |
| 📄 `pages/`    | 화면 (주소 하나 = 파일 하나) |
| ⭐ `features/` | 기능 단위 (예: `auth`)       |
| 🧰 `shared/`   | 어디서나 쓰는 공통 코드      |
| 🧪 `test/`     | 테스트 설정·가짜 API         |
| 🐳 `docker/`   | nginx 설정·시작 스크립트 ※   |
| 🎭 `e2e/`      | E2E 테스트 ※                 |

※ 저장소 맨 위 폴더 (`Dockerfile`, `docker-compose.yml`, `playwright.config.ts`와 함께)

> 📋 **목록 화면 예제**: `npm run dev` 후 `http://localhost:3000/examples/list` (개발 모드에서만 열림, 홈 화면 바로가기에도 있음).
> 검색·필터·정렬·페이지를 갖춘 목록 화면의 기준 예제입니다. 새 목록 화면은 이 예제를 복사해 만듭니다 → `docs/conventions.md` 목록 화면

<details>
<summary>📂 <code>shared/</code> 안쪽 구조</summary>

| 폴더      | 역할             |
| --------- | ---------------- |
| `api/`    | axios·오류 처리  |
| `auth/`   | 토큰 보관·재발급 |
| `config/` | 환경 변수        |
| `hooks/`  | 공통 훅          |
| `i18n/`   | 다국어           |
| `theme/`  | 밝게·어둡게 테마 |
| `lib/`    | 이벤트 버스      |
| `ui/`     | 공통 UI          |
| `utils/`  | 공통 유틸        |

</details>

<details>
<summary>📂 기능 폴더 안쪽 구조 (<code>features/auth</code>)</summary>

```
auth/
├─ api/         API 호출 함수
├─ components/  기능 전용 컴포넌트
├─ hooks/       기능 전용 훅
├─ model/       타입·상태
└─ index.ts     공개 API (밖에서는 이것만 import)
```

</details>

### ➡️ 의존 방향 (한쪽으로만)

```mermaid
flowchart TD
  app --> pages --> features --> shared
```

> [!WARNING]
> `shared`는 `features`·`pages`를 import하지 않습니다.
> 기능끼리는 서로의 `index.ts`만 import합니다.

---

## ⚙️ 환경 변수

☕ Spring의 `application-{profile}.yml`과 같습니다.

| 파일               | 언제 읽나       | 커밋 |
| ------------------ | --------------- | :--: |
| `.env`             | 항상            |  ✅  |
| `.env.development` | `npm run dev`   |  ✅  |
| `.env.production`  | `npm run build` |  ✅  |
| `.env.test`        | `npm test`      |  ✅  |
| `.env.*.local`     | 내 PC 전용      |  ❌  |

<details>
<summary>📋 변수 목록</summary>

| 변수                    | 설명                         |
| ----------------------- | ---------------------------- |
| `VITE_APP_NAME`         | 앱 이름 (탭 제목·상단 바)    |
| `VITE_APP_DESCRIPTION`  | 앱 설명 (검색 결과·미리보기) |
| `VITE_THEME_COLOR`      | 브랜드 색 (휴대폰 상단 바)   |
| `VITE_API_BASE_URL`     | API 주소 (비우면 같은 주소)  |
| `VITE_NOVA_SECRET`      | `X-Nova-Secret` 헤더 값      |
| `VITE_API_TIMEOUT`      | 요청 제한 시간(ms)           |
| `VITE_DEFAULT_LANGUAGE` | 기본 언어                    |
| `VITE_DEV_PORT`         | 개발 서버 포트               |
| `VITE_DEV_PROXY_TARGET` | 프록시 대상 (게이트웨이)     |

</details>

> [!CAUTION]
> `VITE_`로 시작하는 값은 **브라우저에 그대로 내려갑니다.** 비밀 값을 넣으면 안 됩니다.
> (`X-Nova-Secret`은 앱 구분용 이름표라 비밀이 아닙니다 — nova-api 문서 기준)

코드에서는 `import.meta.env` 대신 `env` 객체를 씁니다.

```ts
import { env } from '@/shared/config/env';
env.apiBaseUrl;
```

**➕ 새 변수 추가:** `.env` → `src/vite-env.d.ts` → `src/shared/config/env.ts`

> [!NOTE]
> Docker로 띄울 때는 같은 이름의 환경 변수로 **실행할 때** 값을 바꿀 수 있습니다. → [🐳 Docker 배포](#-docker-배포)

---

## 🐳 Docker 배포

이미지 **하나**를 만들어 두고, 환경 값만 바꿔서 개발·운영에 그대로 띄웁니다.
☕ nova-api가 같은 jar에 `env/.env.${TARGET_ENV}`만 바꿔 띄우는 것과 같습니다.

### 🧱 이미지 구성 (2단계 빌드)

| 단계    | 하는 일                              |
| ------- | ------------------------------------ |
| 1️⃣ 빌드 | `node:24-alpine`에서 `npm run build` |
| 2️⃣ 실행 | nginx 이미지에 `dist/`만 담아 제공   |

최종 이미지는 약 **90MB**이고, root가 아닌 `nginx` 사용자로 실행됩니다.

### ▶️ 실행 순서

1. nova-api를 Docker로 먼저 띄웁니다. (`nova-network` 네트워크가 생김)
2. `.env.docker.local` 파일을 만들고 값을 적습니다. (git 제외)

   ```
   VITE_NOVA_SECRET=백엔드에서_받은_값
   ```

3. 빌드하고 실행합니다.

   ```bash
   docker compose up -d --build
   ```

4. <http://localhost:3000> 에 접속합니다.

### 🔀 요청 흐름

```mermaid
flowchart TD
  B[🌐 브라우저] -->|화면·파일| N[🐳 nova-web<br/>nginx :8080]
  B -->|/api/...| N
  N -->|/api 프록시| G[🚪 nova-gateway-server :8080]
```

### 🔧 실행할 때 바꿀 수 있는 값

- `VITE_*` — 앱 설정. 기본값은 `.env` 값
- `NOVA_API_UPSTREAM` — `/api`를 넘길 곳
  기본값 `http://nova-gateway-server:8080`
- `NGINX_CLIENT_MAX_BODY_SIZE` — 업로드 최대 크기. 기본값 `20m`
- `WEB_PORT` — 내 PC에서 열 포트. 기본값 `3000`
  명령 앞에 씁니다: `WEB_PORT=3001 docker compose up -d`

<details>
<summary>🧐 실행할 때 값이 들어가는 원리</summary>

1. 컨테이너가 시작할 때 `docker/40-nova-runtime-env.sh`가 `VITE_*` 환경 변수를 모아 `env.js`를 만듭니다.
2. `index.html`이 앱보다 먼저 `/env.js`를 읽습니다. → `window.__NOVA_ENV__`
3. `src/shared/config/env.ts`가 빌드 값 위에 이 값을 덮어씁니다. (실행 값이 이김)

`npm run dev`에서는 `public/env.js`가 비어 있어서 `.env` 값을 그대로 씁니다.

</details>

<details>
<summary>⚙️ nginx가 해 주는 것</summary>

| 기능                 | 내용                                                         |
| -------------------- | ------------------------------------------------------------ |
| 🔀 API 프록시        | `/api/**` → 게이트웨이 (CORS 불필요)                         |
| 🔁 새로고침 대응     | `/login` 같은 주소도 `index.html`로 응답                     |
| 📦 캐시              | `assets/` 1년 · `index.html` 매번 확인 · `env.js` 저장 안 함 |
| 🗜️ 압축              | JS·CSS gzip                                                  |
| 🛡️ 보안 헤더         | `X-Frame-Options`, `nosniff` 등                              |
| ❤️ 상태 확인         | `/healthz` → `ok` (Docker HEALTHCHECK)                       |
| 🔍 게이트웨이 재탐색 | 게이트웨이가 늦게 떠도 nginx 재시작 불필요                   |

</details>

> [!CAUTION]
> `VITE_*` 값은 `/env.js`로 **누구나 볼 수 있습니다.** 비밀 값을 넣지 않습니다.
> 시작 로그에는 값이 아니라 개수만 나옵니다.

📚 자세한 내용(직접 `docker run`, 운영 배포, 문제 해결): [docs/deployment.md](docs/deployment.md)

---

## 🔌 nova-api 연동

📖 근거 문서: nova-api [`docs/api-client-guide.md`](https://github.com/anonymous7planet/nova-api/blob/main/docs/api-client-guide.md)

### ✨ 자동으로 해 주는 것

|     | 기능                                              |
| :-: | ------------------------------------------------- |
| 🏷️  | 공통 헤더 추가 (`X-Nova-Secret`, `X-Device-Id` …) |
| 📦  | 요청 본문을 `{ body }`로 감싸기                   |
| 📤  | 응답에서 `data`만 꺼내기                          |
| 🚨  | 오류를 `NovaApiError`로 바꾸기                    |
| 🔄  | 토큰 만료 시 재발급 후 다시 요청                  |
| 💬  | `displayType`대로 오류 표시                       |
| 📝  | 서버 입력 오류를 입력칸에 연결                    |

### 📡 API 호출 예

```ts
import { http } from '@/shared/api';

// GET /api/system/v1/notices?page=1
const list = await http.get<Notice[]>('/api/system/v1/notices', {
  params: { page: 1 },
});

// POST 본문은 자동으로 { "body": {...} }
await http.post<void>('/api/system/v1/notices', { title: '공지' });
```

화면에서는 TanStack Query와 함께 씁니다.

```ts
const { data, isLoading } = useQuery({
  queryKey: ['notices', page],
  queryFn: () => http.get<Notice[]>('/api/system/v1/notices', { params: { page } }),
});
```

### 🔐 토큰 보관 위치

| 값               | 위치            |
| ---------------- | --------------- |
| 🎫 access token  | 🧠 메모리       |
| 🔁 refresh token | 💾 localStorage |
| 📱 기기 ID       | 💾 localStorage |

<details>
<summary>🤔 refresh token을 httpOnly 쿠키에 두지 않은 이유</summary>

- nova-api는 refresh token을 로그인 응답 **본문**으로 주고, 재발급·로그아웃 때 요청 **본문**으로 받습니다.
- 쿠키를 쓰지 않으므로 JavaScript가 값을 들고 있어야 합니다.
- 나중에 nova-api가 쿠키 방식으로 바뀌면 `shared/auth/tokenStore.ts` **한 파일만** 고치면 됩니다.

</details>

### 🔄 토큰 자동 재발급

```mermaid
sequenceDiagram
  participant W as 🖥️ 웹
  participant G as 🚪 게이트웨이
  W->>G: API 요청
  G-->>W: ⏰ GATEWAY-401-04 (만료)
  W->>G: 🔁 refresh token으로 재발급
  G-->>W: 🎫 새 토큰
  W->>G: 원래 요청 다시 보내기
  G-->>W: ✅ 성공
```

- 여러 요청이 동시에 만료돼도 재발급은 **1번만** 합니다.
- 재발급 실패(`AUTH-401-03~06`) → 토큰 삭제 → 🔒 로그인 화면

📖 오류 코드 전체 표: [`docs/api-integration.md`](docs/api-integration.md)

---

## 🌐 다국어 (i18n)

🇰🇷 한국어(기본) · 🇺🇸 영어 · 🇯🇵 일본어 · 🇨🇳 중국어 간체 — nova-api와 같은 4개

| 항목              | 내용                                                              |
| ----------------- | ----------------------------------------------------------------- |
| 📄 번역 파일      | `shared/i18n/locales/{언어}/{기능}.json`                          |
| 🎯 언어 결정      | 저장된 선택 → 브라우저 언어 → 한국어                              |
| 💬 서버 오류 문구 | 같은 언어로 받음 (`Accept-Language`)                              |
| 📅 날짜 표시      | 언어에 맞춰 자동 변경                                             |
| ⚡ 받는 방식      | 한국어는 앱에 포함, 다른 언어는 쓸 때만 받음 (`BUNDLED_LANGUAGE`) |

```tsx
const { t } = useTranslation(); // common
t('button.save'); // 저장
t('home.welcome', { name: '홍길동' }); // 홍길동님, 환영합니다

const { t: tAuth } = useTranslation('auth');
tAuth('login.title'); // 로그인
```

### ➕ 새 문구 추가

1. `ko/*.json`에 키 추가
2. `en`·`ja`·`zh`에도 같은 키 추가

> [!TIP]
> 한 언어라도 키가 빠지면 테스트(`i18n.test.ts`)가 **자동으로 실패**합니다.

<details>
<summary>➕ 새 기능(네임스페이스) 추가</summary>

1. 4개 언어에 `locales/{언어}/{기능}.json` 생성
2. `src/shared/i18n/index.ts`의 `NAMESPACES`에 등록 (번역 파일은 자동으로 찾음)

</details>

---

## 🌗 테마 (다크 모드)

설정 화면에서 **밝게 / 어둡게 / 기기 설정 따르기**(기본) 중에 고릅니다. 고른 값은 이 기기에 저장됩니다.

### 🎨 색은 "토큰" 이름으로 쓰기

토큰: 색에 붙인 **역할 이름**입니다 (☕ 비유: `application.yml`의 프로필별 값). 같은 이름이 테마에 따라 다른 색이 됩니다.

| ❌ 쓰지 않기               | ✅ 이렇게 쓰기                   | 쓰는 곳                           |
| -------------------------- | -------------------------------- | --------------------------------- |
| `bg-gray-50`               | `bg-background`                  | 화면 바탕                         |
| `bg-white`                 | `bg-card`                        | 카드·입력칸·상단 바               |
| `bg-gray-100`              | `bg-muted`                       | 옅은 바탕·눌림 효과               |
| `text-gray-900`            | `text-foreground`                | 본문 글자                         |
| `text-gray-500`            | `text-muted-foreground`          | 보조 글자                         |
| `border-gray-200` / `-300` | `border-border` / `border-input` | 구분선 / 입력칸                   |
| `text-red-600`             | `text-danger`                    | 오류 (`success`·`warning`도 있음) |

- 토큰 값은 `src/index.css` 한 곳에 있습니다: 밝은 값은 `@theme`, 어두운 값은 `.dark`.
- 이름은 shadcn/ui와 같아서, shadcn 컴포넌트를 가져와도 그대로 맞습니다.
- 한 곳만 다르게 하고 싶으면 `dark:` 접두어를 씁니다: `className="bg-card dark:bg-black"`

### ⚙️ 동작 방식

1. `public/theme-init.js`: 앱보다 먼저 저장 값을 읽어 `<html class="dark">`를 붙입니다 (첫 화면 깜빡임 방지).
2. `startThemeSync()` (`main.tsx`): 설정 변경과 기기의 밝게/어둡게 변경을 따라갑니다.
3. 코드에서 쓰기: `useThemeStore((s) => s.mode)`, `useThemeStore.getState().setMode('dark')` (`@/shared/theme`)

> [!TIP]
> 접근성 E2E(`e2e/a11y.e2e.ts`)가 **밝은·어두운 테마 둘 다** 글자 색 대비를 검사합니다. 토큰 값을 바꾸면 `npm run e2e`로 확인하세요.

---

## 📱 앱으로 설치 (PWA)

**PWA**(Progressive Web App)는 웹사이트를 휴대폰 **홈 화면에 앱처럼 추가**하는 표준 기술입니다.
앱 스토어 등록·비용 없이, 지금 배포한 웹 그대로 설치됩니다. (`vite-plugin-pwa`)

| 기능         | 내용                                                                               |
| ------------ | ---------------------------------------------------------------------------------- |
| 📲 설치      | 설정 > **앱 설치** 버튼 (Android Chrome 등). iPhone은 Safari 공유 → 홈 화면에 추가 |
| 🖼️ 앱 정보   | 이름·아이콘·색: `vite.config.ts`의 `manifest`, 아이콘: `public/*.png`              |
| ⚡ 빠른 실행 | 화면 파일을 기기에 저장해 두고 바로 띄움 (서비스 워커)                             |
| 🔔 새 버전   | 배포하면 "새 버전이 있습니다 [새로고침]" 토스트 (`app/PwaUpdatePrompt.tsx`)        |
| 🔒 API       | `/api`·`env.js`는 저장하지 않고 항상 서버에서 받음                                 |

> [!NOTE]
>
> - 서비스 워커(Service Worker)는 브라우저 안에서 도는 "작은 문지기"입니다. 화면 파일을 기기에 저장해 두고, 새 버전이 오면 알려 줍니다.
> - **운영 빌드에서만** 켜집니다. `npm run dev`에서는 꺼져 있으니 확인은 `npm run build && npm run preview`로 합니다.
> - 설치는 **HTTPS**(또는 `localhost`)에서만 됩니다.

**로고·아이콘·색 바꾸기**

1. 로고 `public/favicon.svg`를 바꿉니다. 탭 아이콘과 상단 바 로고에 그대로 쓰입니다.
   - 규칙: **첫 번째 `<rect>`가 바탕**(둥근 사각형)이고, 나머지가 그림입니다.
2. 앱 아이콘 PNG 4종을 다시 만듭니다 (`scripts/generate-icons.mjs`, E2E용 브라우저 사용):
   ```bash
   npm run icons
   ```
   | 파일                                 | 용도                                           |
   | ------------------------------------ | ---------------------------------------------- |
   | `pwa-192x192.png`, `pwa-512x512.png` | 앱 아이콘 (로고 그대로)                        |
   | `maskable-icon-512x512.png`          | Android (바탕을 가득 채우고 그림은 70%로 줄임) |
   | `apple-touch-icon-180x180.png`       | iPhone 홈 화면 (바탕을 가득 채움)              |
3. 색은 `.env`의 `VITE_THEME_COLOR`를 `src/index.css`의 `--color-primary`와 같게 맞춥니다. (`index.html`·앱 정보가 이 값을 씁니다)

---

## ⚡ 성능

Lighthouse(구글의 웹 품질 점수 도구)로 운영 빌드를 잰 결과입니다 (로그인·회원가입·내 정보·설정 화면, gzip 압축).

| 항목                    | 모바일    | 데스크톱  |
| ----------------------- | --------- | --------- |
| 성능                    | 89~92     | 100       |
| 접근성 · 검색 노출(SEO) | 100 · 100 | 100 · 100 |

| 적용한 방법                                               | 효과                                                               |
| --------------------------------------------------------- | ------------------------------------------------------------------ |
| 첫 화면 뼈대 (`index.html`의 상단 바)                     | JS를 받는 동안 흰 화면 대신 상단 바가 먼저 보임                    |
| 번역은 지금 언어만 (`BUNDLED_LANGUAGE`)                   | 다른 언어 번역을 처음에 받지 않음                                  |
| 라이브러리 묶음 나누기 (`vite.config.ts` `codeSplitting`) | 라이브러리가 바뀌지 않으면 브라우저 캐시를 다시 씀                 |
| 화면별 나눠 받기 (`router.tsx`의 `lazy`)                  | 들어간 화면 코드만 받음                                            |
| 기다리는 동안 화면이 밀리지 않게                          | 데이터를 기다리는 동안 자리 표시 대신 폼을 먼저 보여 줌 (회원가입) |

> [!TIP]
> 직접 재 보기: `npm run build` → `npm run preview` → Chrome 개발자 도구(F12) → **Lighthouse** 탭 → 분석.
> `preview`는 압축을 하지 않아 점수가 실제보다 조금 낮게 나옵니다.

---

## 🧩 공통 유틸·훅·UI

> [!TIP]
> 모든 함수에 **사용 예시가 있는 주석(TSDoc)**이 있습니다.
> IntelliJ에서 함수 이름에 마우스를 올리면 바로 보입니다.

### 🛠️ 유틸 `@/shared/utils`

```ts
import { formatDate, maskEmail, isBlank } from '@/shared/utils';
```

| 파일            | 하는 일                    |
| --------------- | -------------------------- |
| 🔤 `string`     | 빈 값·자르기·가리기        |
| 🔢 `number`     | 쉼표·통화·퍼센트           |
| 📅 `date`       | 날짜 형식·"5분 전"         |
| ✅ `validation` | 이메일·폰·비번 검사        |
| 💾 `storage`    | 브라우저 저장소            |
| 🧱 `object`     | 빈 값·pick·omit            |
| 📚 `array`      | 묶기·나누기·정렬           |
| 🔢 `pagination` | 페이지 번호 계산           |
| 🌳 `codeTree`   | 나무 모양 코드 찾기·펼치기 |
| ⏱️ `async`      | 지연·debounce·재시도       |
| 🔗 `url`        | 쿼리 문자열                |
| 📎 `file`       | 다운로드·확장자            |
| 🏷️ `code`       | 코드 Enum                  |
| 📱 `device`     | OS 확인·UUID               |
| 🎨 `cn`         | 클래스 합치기              |

<details>
<summary>📋 함수 이름 전체 보기</summary>

| 파일         | 함수                                                                                                             |
| ------------ | ---------------------------------------------------------------------------------------------------------------- |
| `string`     | `isBlank` `isNotBlank` `defaultIfBlank` `truncate` `maskEmail` `maskName` `maskPhone` `formatPhone` `capitalize` |
| `number`     | `formatNumber` `formatCurrency` `formatPercent` `clamp` `toNumber` `formatBytes`                                 |
| `date`       | `formatDate` `formatDateTime` `fromNow` `diffDays` `getAge` `isValidDate` `toServerDateTime`                     |
| `validation` | `isEmail` `isMobilePhone` `isStrongPassword` `isUrl` `rules`                                                     |
| `storage`    | `localStore` `sessionStore` `createStorage`                                                                      |
| `object`     | `isEmpty` `pick` `omit` `compact` `deepClone` `typedKeys`                                                        |
| `array`      | `groupBy` `chunk` `uniq` `uniqBy` `sortBy` `range`                                                               |
| `pagination` | `getPageItems` `ELLIPSIS` `paginate`                                                                             |
| `codeTree`   | `flattenCodeTree` `findCodeInTree` `codePathOf`                                                                  |
| `async`      | `sleep` `debounce` `throttle` `retry`                                                                            |
| `url`        | `buildQueryString` `parseQueryString` `joinPath`                                                                 |
| `file`       | `downloadBlob` `getFileExtension` `isAllowedExtension` `getFileNameFromDisposition`                              |
| `code`       | `defineCodes`                                                                                                    |
| `device`     | `getOsType` `isMobileDevice` `generateId`                                                                        |

</details>

<details>
<summary>🏷️ 코드 Enum 사용법 (<code>defineCodes</code>)</summary>

nova-api의 `GenderCode` 같은 Enum은 코드 값(`"M"`)으로 주고받습니다.

```ts
export const GenderCode = defineCodes({
  MALE: { code: 'M', labelKey: 'code.gender.M' },
  FEMALE: { code: 'F', labelKey: 'code.gender.F' },
});
type Gender = CodeOf<typeof GenderCode>; // 'M' | 'F'

GenderCode.fromCode('M')?.labelKey; // 번역 키
GenderCode.options(t); // 셀렉트 옵션
```

</details>

### 🪝 훅 `@/shared/hooks`

| 훅                      | 용도                                            |
| ----------------------- | ----------------------------------------------- |
| ⌛ `useDebounce`        | 입력이 멈췄을 때만 값 변경                      |
| 🔘 `useToggle`          | 열기·닫기 상태                                  |
| 💾 `useLocalStorage`    | 새로고침해도 남는 상태                          |
| 📐 `useMediaQuery`      | 화면 크기 조건                                  |
| 📋 `useCopyToClipboard` | 클립보드 복사                                   |
| ⏳ `useCountdown`       | 남은 초 타이머 (인증번호 남은 시간 등)          |
| 📱 `useInstallPrompt`   | 앱 설치(홈 화면에 추가) 버튼                    |
| 🔎 `useListParams`      | 목록 검색·필터·정렬·페이지를 주소에 담기        |
| 🌐 `useFormatter`       | 현재 언어로 숫자·날짜                           |
| 🗂️ `useEnumCodes`       | 서버 코드 목록 (선택 상자용, 화면 언어로)       |
| 🌳 `useGroupCodes`      | DB 공통 코드 그룹 (하위 코드 포함, 화면 언어로) |
| 🌐 `useCodeLanguage`    | 코드 조회에 쓰는 현재 언어                      |

### 🎨 UI `@/shared/ui`

| 컴포넌트            | 용도                                        |
| ------------------- | ------------------------------------------- |
| 🔘 `Button`         | 버튼                                        |
| ✏️ `Input`          | 입력칸                                      |
| 📝 `Textarea`       | 여러 줄 입력+글자 수                        |
| ⚠️ `ErrorState`     | 불러오기 실패+다시 시도                     |
| 🔑 `PasswordInput`  | 비밀번호+보기 버튼                          |
| 🔽 `Select`         | 선택 상자                                   |
| ☑️ `Checkbox`       | 체크박스                                    |
| 🔛 `Switch`         | 켜기/끄기 (설정)                            |
| 🔘 `RadioGroup`     | 하나 고르기                                 |
| 🏷️ `FormField`      | 라벨+입력칸+오류                            |
| 🌀 `Spinner`        | 로딩 표시                                   |
| ⏳ `PageLoading`    | 화면 전체 로딩                              |
| 🌐 `LanguageSelect` | 언어 선택                                   |
| 💬 `dialog`         | 경고창·확인창                               |
| 🗂️ `Card`           | 흰 카드 상자+제목                           |
| 📭 `EmptyState`     | 빈 목록 안내                                |
| 🏷️ `Badge`          | 작은 표시 딱지                              |
| ▒ `Skeleton`        | 로딩 중 회색 자리 (`SkeletonArea`로 감싸기) |
| 🪟 `Modal`          | 내용을 넣는 팝업                            |
| 📊 `DataTable`      | 목록 표 (로딩·빈 목록)                      |
| 🔢 `Pagination`     | 페이지 번호 (0부터)                         |
| 📑 `Tabs`           | 탭 (키보드 ← → 이동)                        |

```ts
if (await dialog.confirm({ message: '삭제할까요?' })) { ... }
```

목록 화면은 `DataTable` + `Pagination` 에 nova-api `NovaPagingResponse` 를 그대로 넣습니다.

```tsx
const { data, isPending } = usePosts(page); // NovaPagingResponse<Post>
<DataTable caption="글 목록" columns={columns} rows={data?.content} rowKey={(p) => p.id} isLoading={isPending} />
<Pagination page={data?.page ?? 0} totalPages={data?.totalPages ?? 0} onChange={setPage} />
```

<details>
<summary>➕ 공통 UI 컴포넌트 추가 (shadcn/ui)</summary>

[shadcn/ui](https://ui.shadcn.com)는 라이브러리를 설치하는 대신 **컴포넌트 코드를 프로젝트에 복사해 직접 관리**하는 방식입니다.
설정(`components.json`)이 되어 있어 명령 한 줄로 추가됩니다.

```bash
npx shadcn@latest add dialog
```

→ `src/shared/ui/`에 파일이 생깁니다. 자유롭게 고쳐 쓰면 됩니다.

</details>

---

## 🧪 테스트

| 도구            | 역할           | ☕ 비유  |
| --------------- | -------------- | -------- |
| Vitest          | 테스트 실행    | JUnit 5  |
| Testing Library | 화면 클릭·입력 | MockMvc  |
| MSW             | 가짜 API 서버  | WireMock |

- 📍 테스트 파일은 대상 파일 옆에 `*.test.ts(x)`
- 🎭 가짜 API 기본 응답: `src/test/msw/handlers.ts`
- 🔀 테스트마다 다른 응답: `server.use(...)`

```ts
server.use(http.get(API('/api/me'), () => HttpResponse.json(ok({ name: '홍길동' }))));
```

👉 IntelliJ에서 실행하는 방법: [IntelliJ 설정](#-intellij-설정)

### 🎭 E2E 테스트 (Playwright)

E2E(End-to-End): **실제 브라우저를 자동으로 조작**해 화면 흐름을 처음부터 끝까지 검사합니다. (☕ 비유: Selenium)

| 구분      | Vitest (위)          | E2E (Playwright)                         |
| --------- | -------------------- | ---------------------------------------- |
| 무엇을    | 함수·컴포넌트 하나   | 화면 흐름 전체 (가입 → 로그인 → 내 정보) |
| 어디서    | 가짜 브라우저(jsdom) | 진짜 브라우저(Chromium, 휴대폰 화면)     |
| 속도      | 빠름 (수 초)         | 느림 (수십 초)                           |
| 언제 실행 | 매번 (`verify`, CI)  | 화면 흐름을 바꿨을 때, 내 PC에서         |

> [!IMPORTANT]
> 💰 E2E는 **CI에서 돌리지 않습니다.** GitHub Actions 무료 사용량을 아끼기 위해 내 PC에서만 실행합니다.

**실행 순서**

1. 브라우저 설치 (처음 한 번): `npm run e2e:install`
2. 실행: `npm run e2e` → 개발 서버(3100 포트)가 자동으로 뜹니다. **nova-api는 실행하지 않아도 됩니다.**
3. 실패하면: `npx playwright show-report` → 실패 순간의 화면·기록을 볼 수 있습니다.

| 파일                     | 내용                                                              |
| ------------------------ | ----------------------------------------------------------------- |
| `playwright.config.ts`   | 설정 (휴대폰 화면, 개발 서버 자동 실행)                           |
| `e2e/auth.e2e.ts`        | 로그인 → 홈 → 내 정보 → 로그아웃, 비밀번호 오류                   |
| `e2e/signup.e2e.ts`      | 회원가입 7단계 → 사진 올리기 → 홈                                 |
| `e2e/a11y.e2e.ts`        | 접근성 자동 검사 (axe, WCAG 2.1 AA): 주요 화면 13개 × 밝게·어둡게 |
| `e2e/support/mockApi.ts` | 가짜 nova-api (`page.route`). 데이터는 `src/test/msw`와 공유      |

- 📍 파일 이름은 `*.e2e.ts` (Vitest의 `*.test.ts`와 섞이지 않게)
- 🔀 테스트마다 다른 응답: `page.route('**/api/...', (route) => route.fulfill(...))`

---

## 📝 코드 규칙·Git

📖 자세한 규칙: [`docs/conventions.md`](docs/conventions.md)

### 💬 커밋 메시지 (nova-api와 같은 형식)

```
[Type] 한국어 요약

- 변경 내용
```

| Type          | 의미      |
| ------------- | --------- |
| ✨ `Feat`     | 기능 추가 |
| 🐛 `Fix`      | 버그 수정 |
| ♻️ `Refactor` | 구조 개선 |
| 📝 `Docs`     | 문서      |
| 🧪 `Test`     | 테스트    |
| 🔧 `Chore`    | 설정·빌드 |

> [!NOTE]
> 🪝 커밋할 때 자동으로 검사합니다.
>
> - 형식이 틀리면 커밋 거부 (`commitlint`)
> - 바뀐 파일 자동 린트·정렬 (`lint-staged`)

> [!IMPORTANT]
> `main`에 직접 커밋하지 않고 **🌿 브랜치 → 🔀 PR**로 진행합니다.

### 🛡️ main 브랜치 보호 규칙

`main`에 들어오는 변경을 검사하는 **출입 규칙**입니다. (☕ Spring Security가 URL마다 접근 규칙을 거는 것과 비슷)

| 규칙                   | 효과                           |
| ---------------------- | ------------------------------ |
| 🚫 직접 push 금지      | PR로만 바꿀 수 있음            |
| ✅ CI 통과 필수        | `verify`가 실패하면 머지 막힘  |
| 🔒 강제 push·삭제 금지 | 기록 덮어쓰기·브랜치 삭제 방지 |

> [!WARNING]
> **비공개(private) 저장소**는 GitHub **Free** 계정에서 규칙이 실제로 적용되지 않습니다.
> **GitHub Pro**로 올리거나 저장소를 **공개(public)**로 바꿔야 동작합니다.

<details>
<summary>⚙️ 설정 순서 보기 (Rulesets)</summary>

1. 저장소 → **Settings** → 왼쪽 **Rules → Rulesets**
2. **New ruleset → New branch ruleset**
3. 이름 `main 보호`, Enforcement status `Active`
4. **Target branches → Add target → Include default branch**
5. **Rules**에서 체크:

| 항목                                  | 값                        |
| ------------------------------------- | ------------------------- |
| Restrict deletions                    | ✅                        |
| Block force pushes                    | ✅                        |
| Require a pull request before merging | approvals **`0`**         |
| Require status checks to pass         | **Add checks** → `verify` |
| Require branches to be up to date     | ✅                        |

6. 맨 아래 **Create**

</details>

<details>
<summary>🤔 승인(approvals) 수를 0으로 하는 이유</summary>

- PR을 만든 사람은 **자기 PR을 승인할 수 없습니다.**
- 혼자 개발할 때 `1`로 하면 아무도 머지하지 못합니다.
- 팀원이 생기면 `1` 이상으로 올립니다.

</details>

<details>
<summary>✨ 함께 켜 두면 좋은 설정</summary>

**Settings → General → Pull Requests**

| 항목                                  | 이유                                  |
| ------------------------------------- | ------------------------------------- |
| ✅ Automatically delete head branches | 머지 후 작업 브랜치 자동 삭제         |
| ✅ Allow squash merging               | 커밋 여러 개를 1개로 합쳐 기록이 깔끔 |

</details>

> [!TIP]
> **잘 걸렸는지 확인:** `main`에 직접 push → `GH013: Repository rule violations` 오류가 나면 성공입니다.

---

## 💡 IntelliJ 설정

> [!WARNING]
> JavaScript·TypeScript는 IntelliJ IDEA **Ultimate**에서만 지원합니다.
> Community 버전이면 VS Code나 WebStorm을 쓰세요.

### ⚙️ 처음 한 번

| 순서 | 메뉴                                                          | 설정                            |
| :--: | ------------------------------------------------------------- | ------------------------------- |
|  1   | File → Open                                                   | `nova-web` 폴더 열기            |
|  2   | Settings → Languages & Frameworks → **Node.js**               | Node 24 선택                    |
|  3   | Settings → Languages & Frameworks → JavaScript → **Prettier** | `Automatic` + `Run on save`     |
|  4   | Settings → **Plugins**                                        | `Oxc` 설치 (린트 표시)          |
|  5   | Settings → Editor → **Code Style**                            | `EditorConfig` 켜기 (기본 켜짐) |

### ▶️ 테스트 실행

| 범위           | 방법                               |
| -------------- | ---------------------------------- |
| 📄 파일 하나   | `describe` 왼쪽 ▶ → Run            |
| 🎯 테스트 하나 | `it(...)` 왼쪽 ▶                   |
| 📦 전체        | `package.json`의 `test:run` 왼쪽 ▶ |
| ⌨️ 터미널      | `npm run test:run`                 |

E2E 테스트(`e2e/*.e2e.ts`)도 같은 방법입니다. `test(...)` 왼쪽 ▶ → Run (IntelliJ Ultimate의 Playwright 지원). 안 보이면 터미널에서 `npm run e2e`.

> [!TIP]
> IntelliJ가 Vitest를 자동 인식해서 **JUnit처럼 🟢🔴 결과 트리**로 보여 줍니다.
> 실패하면 기대값(Expected)과 실제값(Received)을 비교해 보세요.

### 🐞 디버깅

- 개발 서버: `package.json`의 `dev` 왼쪽 ▶ → **Debug**
- 테스트: ▶ 대신 🐞 **Debug** → 중단점(breakpoint)에서 멈춤

---

## 📦 새 프로젝트로 가져가기

> [!TIP]
> 아래 순서는 실제로 빈 폴더에 복사해 새 프로젝트(`shop-web`)를 만들어 보며 확인했습니다.

### ✅ 시작 체크리스트

| 순서 | 할 일                                                                                                                  | 바뀌는 곳                                                                                         |
| ---- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| 1    | 📋 저장소 복사 (GitHub **Use this template** 또는 clone 후 `.git` 삭제)                                                | —                                                                                                 |
| 2    | 🏷️ `package.json`의 `name`·`description`, `version`은 `0.1.0`                                                          | `name`은 **저장 키 앞머리**(`shop-web:`)로도 쓰여 같은 주소에서 여러 앱을 띄워도 값이 섞이지 않음 |
| 3    | 🪧 `.env`의 `VITE_APP_NAME`·`VITE_APP_DESCRIPTION`                                                                     | 탭 제목·상단 바·설정 > 앱 정보·앱 설치 이름                                                       |
| 4    | 🎨 `.env`의 `VITE_THEME_COLOR="#0f766e"`(따옴표 필수) + `src/index.css`의 `--color-primary` (어두운 테마 `.dark` 값도) | 두 값을 같게 맞춤. 휴대폰 상단 바 색과 버튼·링크 색                                               |
| 5    | 🖼️ `public/favicon.svg`(로고) 교체 → `npm run icons`                                                                   | 탭 아이콘·상단 바 로고·앱 아이콘 4종                                                              |
| 6    | 🧹 `src/pages/HomePage.tsx` 정리, 필요 없는 기능 지우기 (아래 표)                                                      | —                                                                                                 |
| 7    | 🐳 `docker-compose.yml`의 서비스·컨테이너·네트워크 이름, `Dockerfile`의 `NOVA_API_UPSTREAM`                            | —                                                                                                 |
| 8    | 🤖 `CLAUDE.md`의 "프로젝트 개요"                                                                                       | Claude Code가 읽는 안내서                                                                         |
| 9    | ▶️ `npm install` → `npm run verify` → `npm run build`                                                                  | 모두 통과하면 완료                                                                                |

### 🧩 기능 묶음과 지우는 방법

기능끼리 아래처럼 이어져 있습니다. **화살표 왼쪽을 지우면 오른쪽도 고쳐야 합니다.**

```
auth(로그인) ─▶ signup(회원가입) ─▶ profile(내 정보·수정) ─▶ account(비밀번호·약관·탈퇴)
                    ▲                     │
photo(프로필 사진) ──┘                     └─▶ 설정 화면(선택 약관)
```

| 묶음        | 지울 폴더·파일 (`src/` 아래)                                     | 화면 주소        | 같이 고칠 곳                                                                                             |
| ----------- | ---------------------------------------------------------------- | ---------------- | -------------------------------------------------------------------------------------------------------- |
| 목록 예제   | `features/examples`, `pages/ExampleListPage.tsx`                 | `/examples/list` | `app/router.tsx`, `pages/HomePage.tsx`(개발용 링크), `e2e/a11y.e2e.ts`                                   |
| 프로필 사진 | `features/photo`, `pages/ProfilePhotoPage.tsx`                   | `/me/photos`     | 회원가입 `PhotoStep`·`SignupForm`·`model/schema.ts`(사진 단계), `pages/MyPage.tsx`, `test/msw/member.ts` |
| 이메일 찾기 | `features/recovery`의 `FindEmailForm`, `pages/FindEmailPage.tsx` | `/find-email`    | `app/router.tsx`, `features/auth` 로그인 폼 링크                                                         |

> [!IMPORTANT]
> **회원가입 항목(MBTI·흡연 등)은 지우지 말고 바꾸세요.** 회원가입 칸은 내 정보 수정 화면이 그대로 다시 씁니다(`ProfileFields`).
> 바꿀 곳: `features/signup/model/types.ts`(서버 요청 형식) → `model/schema.ts`(입력 규칙·단계) → `components/*Step.tsx`(화면) → 번역 `auth.signup.*`.
> 백엔드가 nova-api가 아니라면 `shared/`·`app/`만 가져가고, `features/`는 새로 만드는 편이 빠릅니다.

지운 뒤에는 `npm run verify`가 알려 주는 곳(타입 오류·테스트)을 따라 고치면 됩니다. 번역 키는 4개 언어에서 함께 지웁니다(`i18n.test.ts`가 검사).

### 🔒 남겨 둘 것 / ✏️ 바꿀 것

| 🔒 남겨 둘 것      | ✏️ 바꿀 것       |
| ------------------ | ---------------- |
| `shared/**`        | `pages/**`       |
| `app/**`           | `features/**` ※1 |
| `features/auth` ※2 | 번역 문구        |
| 설정 파일          | 색상·로고        |

※1 auth 제외 · ※2 nova-api 인증을 쓸 때 (경로는 모두 `src/` 아래)

---

<div align="center">

Made with ☕ + ⚛️ for **Anonymous Planet** 🪐

</div>
