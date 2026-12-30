<div align="center">

# 🪐 nova-web

**Nova 서비스 소개(광고) 사이트**

친구 찾기·소개팅·맞선 서비스 Nova를 알리는 웹 페이지

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Node](https://img.shields.io/badge/Node-24_LTS-5FA04E?logo=nodedotjs&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)

</div>

> [!NOTE]
> 로그인·회원가입 같은 회원 기능이 있는 **표준 템플릿**은 [react-web-template](https://github.com/anonymous7planet/react-web-template) 저장소에 있습니다.

---

## 📑 목차

- 🚀 [빠른 시작](#-빠른-시작)
- 📣 [소개 페이지 고치기](#-소개-페이지-고치기) — 문구·가입 버튼·그림
- 🔍 [검색 노출과 프리렌더](#-검색-노출과-프리렌더)
- ⌨️ [명령어](#️-명령어)
- 📁 [폴더 구조](#-폴더-구조)
- ⚙️ [환경 변수](#️-환경-변수)
- 🐳 [Docker 배포](#-docker-배포)
- 🌐 [다국어](#-다국어-i18n)
- 🌗 [테마 (다크 모드)](#-테마-다크-모드)
- 🧩 [공통 유틸·훅·UI](#-공통-유틸훅ui)
- 🧪 [테스트](#-테스트)
- 📝 [코드 규칙·Git](#-코드-규칙git)
- 💡 [IntelliJ 설정](#-intellij-설정)

📚 자세한 문서: [코드 규칙](docs/conventions.md) · [배포 상세](docs/deployment.md)

---

## 🚀 빠른 시작

> Windows + IntelliJ 기준입니다. 백엔드(nova-api) 없이 실행됩니다.

1. <https://nodejs.org> 에서 **Node 24 LTS**를 설치합니다.
2. 저장소를 받고 IntelliJ에서 **File → Open** → `nova-web`

   ```bash
   git clone https://github.com/anonymous7planet/nova-web.git
   ```

3. IntelliJ **Terminal**에서 의존성을 설치합니다. (☕ Maven이 jar를 받는 것과 같음)

   ```bash
   npm install
   ```

4. 개발 서버를 실행하고 <http://localhost:3000> 에 접속합니다.

   ```bash
   npm run dev
   ```

---

## 📣 소개 페이지 고치기

| 바꿀 것            | 위치                                                                                     |
| ------------------ | ---------------------------------------------------------------------------------------- |
| 📝 문구 (4개 언어) | `src/shared/i18n/locales/{언어}/landing.json`                                            |
| 🧱 구성·순서       | `src/pages/HomePage.tsx` (첫 화면 → 특징 4개 → 이용 순서 → 안내 문구)                    |
| 🔘 가입 버튼 주소  | `.env`의 `VITE_SIGNUP_URL` (비우면 "곧 만나요")                                          |
| 🏷️ 이름·설명       | `.env`의 `VITE_APP_NAME`, `VITE_APP_DESCRIPTION`                                         |
| 🎨 색              | `.env`의 `VITE_THEME_COLOR="#6d5bd0"`(따옴표 필수) + `src/index.css`의 `--color-primary` |
| 🖼️ 로고            | `public/favicon.svg` 교체 → `npm run icons` (아이콘 4종 + 링크 미리보기 그림)            |

> [!IMPORTANT]
> 지금 문구는 **초안**입니다. 출시 전에 실제 제공 기능·이용 조건과 같은지 확인하세요.
> 확인할 수 없는 표현("100% 보장" 등)은 과장 광고가 될 수 있습니다.

---

## 🔍 검색 노출과 프리렌더

**프리렌더**: 빌드할 때 소개 화면(`/`, `/how`, `/app`)을 완성된 HTML로 미리 만들어 두는 것입니다. (☕ 비유: Thymeleaf로 만든 HTML을 파일로 저장)
JS를 실행하지 않는 검색 로봇·카카오톡 미리보기도 내용을 읽을 수 있습니다.

`npm run build`가 차례로 하는 일:

1. 타입 검사
2. `src/prerender.tsx`를 Node에서 실행할 수 있게 빌드
3. 본 빌드에서 만든 HTML을 `index.html`의 `<!--prerender-->` 자리에 넣기. `/how`, `/app`은 `how.html`, `app.html`로 따로 저장 (`vite.config.ts`)

| 알아 둘 것            | 내용                                                                                       |
| --------------------- | ------------------------------------------------------------------------------------------ |
| 그 밖의 주소          | `/notices` 등은 뼈대만 있는 `shell.html`을 줌 (nginx·서비스 워커)                          |
| 화면을 더 미리 만들기 | `src/prerender.tsx`의 `PRERENDER_PAGES`에 더하고, 라우터에서 `lazy` 없이 넣기              |
| 미리 만드는 언어      | 기본 언어(`VITE_DEFAULT_LANGUAGE`, ko). 다른 언어 방문자는 앱이 뜨면 바뀜                  |
| 링크 미리보기 그림    | `VITE_SITE_URL`(사이트 주소)을 넣어야 카카오톡 등에서 보임                                 |
| 빌드할 때 값          | 미리 만든 HTML에는 **빌드할 때** 값이 들어감. 이름·주소는 `.env`에 넣고 빌드하는 것을 권장 |
| 홈 화면 코드          | `window` 같은 브라우저 전용 값을 그릴 때 쓰지 않기 (Node에서도 그려야 함)                  |

---

## 📄 화면 목록

| 주소                          | 화면             | 코드                                      | nova-api                                     |
| ----------------------------- | ---------------- | ----------------------------------------- | -------------------------------------------- |
| `/`                           | 소개 + 팝업·배너 | `pages/HomeRoute.tsx`, `features/display` | `GET /api/system/v1/displays`                |
| `/how`                        | 만남 방식        | `pages/HowPage.tsx`                       | 없음                                         |
| `/app`                        | 앱 소개          | `pages/AppPage.tsx`                       | 없음                                         |
| `/notices`, `/notices/{번호}` | 공지 목록·상세   | `features/notice`                         | `GET /api/system/v1/notices`                 |
| `/faq`                        | 자주 묻는 질문   | `features/faq`                            | `GET /api/system/v1/faqs`                    |
| `/inquiry`                    | 1:1 문의하기     | `features/inquiry`                        | `POST /api/member/v1/guest-inquiries`        |
| `/inquiry/lookup`             | 답변 확인        | `features/inquiry`                        | `POST /api/member/v1/guest-inquiries/lookup` |

- 모두 로그인 없이 부릅니다. 사이트 구분 값은 `NOVA_WEB` (`shared/api/site.ts`)
- 백엔드 없이 `npm run dev`로 보면 소개 페이지만 정상이고, 나머지는 "불러오지 못했습니다"가 나옵니다.
- 팝업·배너의 "오늘 하루 보지 않기"는 이 브라우저에 자정까지 저장합니다.

---

## ⌨️ 명령어

| 명령어               | 하는 일                                                    |
| -------------------- | ---------------------------------------------------------- |
| ▶️ `npm run dev`     | 개발 서버                                                  |
| ✅ `npm run verify`  | PR 전 전체 검사 (타입·린트·포맷·테스트)                    |
| 🧪 `npm test`        | 테스트 (저장하면 자동 재실행)                              |
| 🏗️ `npm run build`   | 운영 빌드(프리렌더 포함) → `dist/`                         |
| 👀 `npm run preview` | 빌드 결과 미리 보기                                        |
| 🎭 `npm run e2e`     | E2E 테스트 (내 PC에서만, 처음 한 번 `npm run e2e:install`) |
| 🖼️ `npm run icons`   | 로고로 아이콘·미리보기 그림 만들기                         |

---

## 📁 폴더 구조

| 폴더·파일           | 역할                                                     |
| ------------------- | -------------------------------------------------------- |
| `src/main.tsx`      | 시작점                                                   |
| `src/prerender.tsx` | 소개 페이지 HTML 미리 만들기                             |
| `src/app/`          | 라우터·공통 틀(상단 바·언어 선택)                        |
| `src/pages/`        | 화면 (위 화면 목록, 오류, 없는 주소)                     |
| `src/features/`     | 기능별 API·컴포넌트 (notice, display, faq, inquiry)      |
| `src/shared/`       | 공통 코드 (설정·다국어·UI·유틸. API 호출·오류 처리 포함) |
| `public/`           | 로고·아이콘·`robots.txt`                                 |
| `e2e/`, `docker/`   | E2E 테스트, nginx 설정                                   |

의존 방향: `app → pages → features → shared` (반대 방향 금지)

---

## ⚙️ 환경 변수

☕ Spring의 `application-{profile}.yml`과 같습니다. `.env`(항상), `.env.development`, `.env.production`, `.env.test`, 내 PC 전용 `.env.*.local`(커밋 안 함)

| 변수                    | 설명                                       |
| ----------------------- | ------------------------------------------ |
| `VITE_APP_NAME`         | 이름 (탭·상단 바·미리보기)                 |
| `VITE_APP_DESCRIPTION`  | 설명 (검색 결과·미리보기)                  |
| `VITE_SITE_URL`         | 사이트 주소, 끝에 `/` 없이 (미리보기 그림) |
| `VITE_SIGNUP_URL`       | 가입 버튼 주소 (`http`·`https`만)          |
| `VITE_THEME_COLOR`      | 휴대폰 상단 바 색                          |
| `VITE_DEFAULT_LANGUAGE` | 기본 언어                                  |
| `VITE_DEV_PORT`         | 개발 서버 포트                             |

> [!CAUTION]
> `VITE_` 값은 브라우저에 그대로 보입니다. 비밀 값을 넣지 않습니다.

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

1. nova-api를 Docker로 먼저 띄웁니다. (`docker-compose.yml`이 `nova-network` 네트워크에 붙기 때문)
2. 빌드하고 실행합니다.

   ```bash
   docker compose up -d --build
   ```

3. <http://localhost:3000> 에 접속합니다.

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
| 🔁 새로고침 대응     | `/error` 같은 주소도 `index.html`로 응답                     |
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

## 🌐 다국어 (i18n)

🇰🇷 한국어(기본) · 🇺🇸 영어 · 🇯🇵 일본어 · 🇨🇳 중국어 간체. 화면 아래에서 바꿉니다.

| 항목         | 내용                                                               |
| ------------ | ------------------------------------------------------------------ |
| 📄 번역 파일 | `src/shared/i18n/locales/{언어}/{묶음}.json` (`common`, `landing`) |
| 🎯 언어 결정 | 저장된 선택 → 브라우저 언어 → 한국어                               |
| ⚡ 받는 방식 | 한국어는 앱에 포함, 다른 언어는 쓸 때만 받음                       |

- 새 문구: 4개 언어에 같은 키를 추가합니다. 빠지면 `i18n.test.ts`가 실패합니다.
- 새 묶음: 4개 언어에 파일을 만들고 `src/shared/i18n/index.ts`의 `NAMESPACES`에 등록합니다.

---

## 🌗 테마 (다크 모드)

**기기 설정(밝게·어둡게)을 따릅니다.** 화면에 선택 메뉴는 두지 않았습니다.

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
| 🔢 `StepList`       | 번호가 붙은 순서 목록                       |
| `StepList`          | 번호가 붙은 순서 목록                       |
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

`DataTable` + `Pagination` 에 nova-api `NovaPagingResponse` 를 그대로 넣습니다.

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

| 도구                | 역할                    | ☕ 비유  |
| ------------------- | ----------------------- | -------- |
| Vitest              | 테스트 실행             | JUnit 5  |
| Testing Library     | 화면 클릭·입력          | MockMvc  |
| MSW                 | 가짜 API 서버           | WireMock |
| Playwright (`e2e/`) | 실제 브라우저 자동 조작 | Selenium |

| E2E 파일             | 내용                           |
| -------------------- | ------------------------------ |
| `e2e/landing.e2e.ts` | 소개 페이지, 언어 바꾸기       |
| `e2e/a11y.e2e.ts`    | 접근성 자동 검사 (밝게·어둡게) |

> [!IMPORTANT]
> 💰 E2E는 CI에서 돌리지 않습니다. 내 PC에서만 실행합니다.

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

<div align="center">

Made with ☕ + ⚛️ for **Anonymous Planet** 🪐

</div>
