# nova-web

**React + TypeScript 표준 프로젝트**입니다.
[nova-api](https://github.com/anonymous7planet/nova-api)(Spring Cloud MSA)와 연동하는 웹 프론트이며,
새 React 프로젝트를 시작할 때 이 저장소를 복사해서 씁니다.

> 백엔드 개발자를 위해 낯선 용어는 **Spring에서 비슷한 것**에 빗대어 설명합니다.

---

## 목차

1. [기술 구성](#1-기술-구성)
2. [시작하기](#2-시작하기)
3. [명령어](#3-명령어)
4. [폴더 구조](#4-폴더-구조)
5. [환경 변수](#5-환경-변수)
6. [nova-api 연동](#6-nova-api-연동)
7. [다국어 (i18n)](#7-다국어-i18n)
8. [공통 유틸·훅·UI](#8-공통-유틸훅ui)
9. [테스트](#9-테스트)
10. [코드 규칙·Git](#10-코드-규칙git)
11. [IntelliJ 설정](#11-intellij-설정)
12. [새 프로젝트로 가져가기](#12-새-프로젝트로-가져가기)

자세한 문서: [`docs/api-integration.md`](docs/api-integration.md) · [`docs/conventions.md`](docs/conventions.md)

---

## 1. 기술 구성

| 분야             | 기술                     | Spring 비유         |
| ---------------- | ------------------------ | ------------------- |
| 언어             | TypeScript 7             | Java                |
| UI               | React 19                 | 화면(View)          |
| 빌드             | Vite 8                   | Gradle + `bootRun`  |
| 패키지           | npm                      | Maven               |
| 라우팅           | React Router 8           | `@RequestMapping`   |
| API 호출         | axios                    | `RestClient`        |
| 서버 데이터 캐시 | TanStack Query 5         | `@Cacheable`        |
| 전역 상태        | Zustand 5                | 싱글톤 `@Component` |
| 폼·검증          | React Hook Form + Zod    | `@Valid` + DTO      |
| 다국어           | i18next                  | `MessageSource`     |
| 날짜             | dayjs                    | `java.time`         |
| 스타일           | Tailwind CSS 4           | (없음)              |
| UI 컴포넌트      | shadcn/ui 방식           | (없음)              |
| 알림             | sonner                   | (없음)              |
| 린트             | oxlint                   | Checkstyle          |
| 포맷             | Prettier                 | IntelliJ 포매터     |
| 테스트           | Vitest + Testing Library | JUnit 5             |
| 가짜 API         | MSW                      | WireMock            |
| 커밋 검사        | Husky + commitlint       | (없음)              |

**왜 ESLint가 아니라 oxlint인가요?**
Vite 공식 템플릿의 기본값이 TypeScript 7 + oxlint입니다.
ESLint의 TypeScript 플러그인은 아직 TypeScript 6.0까지만 지원합니다.
oxlint는 ESLint 규칙(react-hooks, import 등)을 그대로 지원하고 훨씬 빠릅니다.

---

## 2. 시작하기

### 준비물

| 항목    | 버전              |
| ------- | ----------------- |
| Node.js | 24 LTS (`.nvmrc`) |
| npm     | Node에 포함       |

Windows에서는 [nvm-windows](https://github.com/coreybutler/nvm-windows)로 Node 버전을 관리하면 편합니다.

### 실행 순서

1. 의존성 설치 (Maven의 `dependency:resolve`와 비슷)

   ```bash
   npm install
   ```

2. `X-Nova-Secret` 값 넣기
   `.env.development.local` 파일을 만들고 백엔드 담당자에게 받은 값을 넣습니다. (git에 올라가지 않음)

   ```bash
   VITE_NOVA_SECRET=받은값
   ```

3. nova-api 게이트웨이(8080)를 실행합니다.
   방법: nova-api `README.md` / `CLAUDE.md` 4장

4. 개발 서버 실행

   ```bash
   npm run dev
   ```

5. 브라우저에서 <http://localhost:3000> 접속

> 개발 서버는 `/api/**` 요청을 게이트웨이(`http://localhost:8080`)로 넘겨줍니다(프록시).
> 브라우저 입장에서는 같은 주소라 CORS 문제가 없습니다.

---

## 3. 명령어

| 명령어                  | 하는 일                                 |
| ----------------------- | --------------------------------------- |
| `npm run dev`           | 개발 서버 (저장하면 화면 자동 갱신)     |
| `npm run build`         | 타입 검사 + 운영 빌드 (`dist/`)         |
| `npm run preview`       | 빌드 결과 미리 보기                     |
| `npm run typecheck`     | 타입 검사만                             |
| `npm run lint`          | 린트 검사                               |
| `npm run lint:fix`      | 린트 자동 수정                          |
| `npm run format`        | 코드 정렬 (Prettier)                    |
| `npm run format:check`  | 정렬 검사만                             |
| `npm test`              | 테스트 (감시 모드)                      |
| `npm run test:run`      | 테스트 한 번 실행                       |
| `npm run test:coverage` | 테스트 + 커버리지 (`coverage/`)         |
| `npm run verify`        | PR 전 전체 검사 (타입·린트·포맷·테스트) |

CI(`.github/workflows/ci.yml`)는 `verify` 항목과 `build`를 실행합니다.

---

## 4. 폴더 구조

**기능(feature) 단위**로 나눕니다. 화면은 기능을 조립하고, 기능은 공통 코드를 씁니다.

```
src/
├─ main.tsx          # 시작점 (Spring의 main)
├─ index.css         # 전역 스타일·디자인 토큰
├─ app/              # 앱 조립
│  ├─ router.tsx     # 화면 주소 목록
│  ├─ RootLayout.tsx # 공통 틀(상단 바)·전역 이벤트
│  ├─ queryClient.ts # 서버 데이터 캐시 정책
│  └─ providers/     # Provider 묶음
├─ pages/            # 화면 (주소 하나 = 파일 하나)
├─ features/         # 기능 단위
│  └─ auth/          # 로그인·로그아웃 (예시)
│     ├─ api/        # API 호출 함수
│     ├─ components/ # 기능 전용 컴포넌트
│     ├─ hooks/      # 기능 전용 훅
│     ├─ model/      # 타입·상태
│     └─ index.ts    # 공개 API (밖에서는 이것만 import)
├─ shared/           # 어디서나 쓰는 공통 코드
│  ├─ api/           # axios·오류 처리·응답 타입
│  ├─ auth/          # 토큰 보관·재발급·기기 ID
│  ├─ config/        # 환경 변수
│  ├─ hooks/         # 공통 훅
│  ├─ i18n/          # 다국어 설정·번역 파일
│  ├─ lib/           # 이벤트 버스 등
│  ├─ ui/            # 공통 UI 컴포넌트
│  └─ utils/         # 공통 유틸 함수
└─ test/             # 테스트 설정·가짜 API
```

### 의존 방향 (한쪽으로만)

```
pages → features → shared
  app → pages, features, shared
```

- `shared`는 `features`·`pages`를 import하지 않습니다.
- 기능끼리는 서로의 `index.ts`만 import합니다.

---

## 5. 환경 변수

Spring의 `application-{profile}.yml`과 같습니다.

| 파일               | 언제 읽나       | 커밋 |
| ------------------ | --------------- | ---- |
| `.env`             | 항상            | ⭕   |
| `.env.development` | `npm run dev`   | ⭕   |
| `.env.production`  | `npm run build` | ⭕   |
| `.env.test`        | `npm test`      | ⭕   |
| `.env.*.local`     | 내 PC 전용 값   | ❌   |

| 변수                    | 설명                       |
| ----------------------- | -------------------------- |
| `VITE_APP_NAME`         | 앱 이름 (탭 제목)          |
| `VITE_API_BASE_URL`     | API 주소. 비우면 같은 주소 |
| `VITE_NOVA_SECRET`      | `X-Nova-Secret` 헤더 값    |
| `VITE_API_TIMEOUT`      | 요청 제한 시간(ms)         |
| `VITE_DEFAULT_LANGUAGE` | 기본 언어                  |
| `VITE_DEV_PORT`         | 개발 서버 포트             |
| `VITE_DEV_PROXY_TARGET` | 프록시 대상(게이트웨이)    |

- `VITE_`로 시작하는 값만 브라우저 코드에서 읽을 수 있습니다.
- **브라우저에 내려가는 값이므로 비밀 값을 넣으면 안 됩니다.**
  (`X-Nova-Secret`은 앱 구분용 이름표라 비밀이 아닙니다 — nova-api 문서 기준)
- 코드에서는 `import.meta.env`를 직접 읽지 말고 `env` 객체를 씁니다.

```ts
import { env } from '@/shared/config/env';
env.apiBaseUrl;
```

새 변수 추가: `.env` → `src/vite-env.d.ts` → `src/shared/config/env.ts` 순서로 적습니다.

---

## 6. nova-api 연동

근거 문서: nova-api [`docs/api-client-guide.md`](https://github.com/anonymous7planet/nova-api/blob/main/docs/api-client-guide.md)

### 한눈에 보기

| 항목                      | 처리 위치                    |
| ------------------------- | ---------------------------- |
| 공통 헤더 자동 추가       | `shared/api/headers.ts`      |
| 본문 `{ body }` 감싸기    | `shared/api/http.ts`         |
| 응답 `data` 꺼내기        | `shared/api/http.ts`         |
| 오류 → `NovaApiError`     | `shared/api/NovaApiError.ts` |
| 토큰 만료 시 자동 재발급  | `shared/api/client.ts`       |
| `displayType`별 화면 표시 | `shared/api/errorHandler.ts` |
| 입력 오류 → 입력칸 연결   | `shared/api/formErrors.ts`   |

### API 호출 예

```ts
import { http } from '@/shared/api';

// GET /api/system/v1/notices?page=1
const list = await http.get<Notice[]>('/api/system/v1/notices', {
  params: { page: 1 },
});

// POST 본문은 자동으로 { "body": {...} } 로 감싸짐
await http.post<void>('/api/system/v1/notices', { title: '공지' });
```

화면에서는 TanStack Query와 함께 씁니다.

```ts
const { data, isLoading } = useQuery({
  queryKey: ['notices', page],
  queryFn: () => http.get<Notice[]>('/api/system/v1/notices', { params: { page } }),
});
```

### 토큰 보관 위치

| 토큰    | 위치         | 이유                                      |
| ------- | ------------ | ----------------------------------------- |
| access  | 메모리       | 스크립트 공격(XSS)으로 꺼내기 가장 어려움 |
| refresh | localStorage | nova-api가 본문으로 주고받음              |
| 기기 ID | localStorage | 브라우저마다 고정값                       |

- **refresh token을 httpOnly 쿠키에 두지 않은 이유:**
  nova-api는 refresh token을 로그인 응답 **본문**으로 주고, 재발급·로그아웃 때 요청 **본문**으로 받습니다.
  쿠키를 쓰지 않으므로 JavaScript가 값을 들고 있어야 합니다.
- 나중에 nova-api가 쿠키 방식으로 바뀌면 `shared/auth/tokenStore.ts`만 고치면 됩니다.

### 토큰 자동 재발급 흐름

1. API 요청 → `GATEWAY-401-04`(access 만료)
2. refresh token으로 재발급 (`/api/auth/v1/token/refresh`)
3. 새 access token으로 **원래 요청을 1번 다시 보냄**
4. 재발급 실패(`AUTH-401-03~06`) → 토큰 삭제 → 로그인 화면

여러 요청이 동시에 만료돼도 재발급 요청은 **1번만** 보냅니다.

자세한 흐름·오류 코드표: [`docs/api-integration.md`](docs/api-integration.md)

---

## 7. 다국어 (i18n)

지원 언어는 nova-api와 같은 4개입니다: **한국어(기본)·영어·일본어·중국어 간체**

| 항목           | 내용                                         |
| -------------- | -------------------------------------------- |
| 번역 파일      | `src/shared/i18n/locales/{언어}/{기능}.json` |
| 언어 결정      | 저장된 선택 → 브라우저 언어 → 한국어         |
| 서버 오류 문구 | `Accept-Language`로 같은 언어 요청           |
| 날짜 표시      | 언어에 맞춰 자동 변경                        |

```tsx
const { t } = useTranslation(); // common
t('button.save'); // 저장
t('home.welcome', { name: '홍길동' }); // 홍길동님, 환영합니다

const { t: tAuth } = useTranslation('auth');
tAuth('login.title'); // 로그인
```

### 새 문구 추가

1. `ko/*.json`에 키 추가
2. `en`·`ja`·`zh`에도 같은 키 추가
3. 테스트(`i18n.test.ts`)가 **키 누락을 자동으로 잡아냅니다**

### 새 기능(네임스페이스) 추가

1. 4개 언어에 `locales/{언어}/{기능}.json` 생성
2. `src/shared/i18n/index.ts`의 `resources`와 `ns`에 등록

---

## 8. 공통 유틸·훅·UI

모든 함수에 **사용 예시가 있는 주석(TSDoc)**이 달려 있습니다.
IntelliJ에서 함수 이름에 마우스를 올리면 바로 보입니다.

### 유틸 (`@/shared/utils`)

| 파일         | 주요 함수                                                                      |
| ------------ | ------------------------------------------------------------------------------ |
| `string`     | `isBlank` `truncate` `maskEmail` `maskName` `maskPhone` `formatPhone`          |
| `number`     | `formatNumber` `formatCurrency` `formatPercent` `toNumber` `formatBytes`       |
| `date`       | `formatDate` `formatDateTime` `fromNow` `diffDays` `getAge` `toServerDateTime` |
| `validation` | `isEmail` `isMobilePhone` `isStrongPassword` `rules`(zod)                      |
| `storage`    | `localStore` `sessionStore` (JSON·만료 시간 지원)                              |
| `object`     | `isEmpty` `pick` `omit` `compact` `deepClone`                                  |
| `array`      | `groupBy` `chunk` `uniq` `uniqBy` `sortBy` `range`                             |
| `async`      | `sleep` `debounce` `throttle` `retry`                                          |
| `url`        | `buildQueryString` `parseQueryString` `joinPath`                               |
| `file`       | `downloadBlob` `getFileExtension` `getFileNameFromDisposition`                 |
| `code`       | `defineCodes` (nova-api `BaseEnum` 대응)                                       |
| `device`     | `getOsType` `isMobileDevice` `generateId`                                      |
| `cn`         | Tailwind 클래스 합치기                                                         |

```ts
import { formatDate, maskEmail, isBlank } from '@/shared/utils';
```

#### 코드 Enum (`defineCodes`)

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

### 훅 (`@/shared/hooks`)

| 훅                   | 용도                              |
| -------------------- | --------------------------------- |
| `useDebounce`        | 검색어 입력이 멈췄을 때만 값 변경 |
| `useToggle`          | 열기·닫기 상태                    |
| `useLocalStorage`    | 새로고침해도 남는 상태            |
| `useMediaQuery`      | 화면 크기 조건                    |
| `useCopyToClipboard` | 클립보드 복사                     |
| `useFormatter`       | 현재 언어로 숫자·날짜 표시        |

### UI (`@/shared/ui`)

| 컴포넌트               | 용도                                |
| ---------------------- | ----------------------------------- |
| `Button`               | 버튼 (`variant`, `size`, `loading`) |
| `Input`                | 입력칸 (`invalid`)                  |
| `FormField`            | 라벨 + 입력칸 + 오류 문구           |
| `Spinner`              | 로딩 표시                           |
| `PageLoading`          | 화면 전체 로딩 표시                 |
| `LanguageSelect`       | 언어 선택                           |
| `dialog.alert/confirm` | 경고창·확인창 (어디서나 호출)       |

```ts
if (await dialog.confirm({ message: '삭제할까요?' })) { ... }
```

#### 공통 UI 컴포넌트 추가

[shadcn/ui](https://ui.shadcn.com) 방식을 씁니다.
라이브러리를 설치하는 대신, **컴포넌트 코드를 프로젝트에 복사해 직접 관리**합니다.
설정(`components.json`)이 되어 있어 아래 명령으로 추가할 수 있습니다.

```bash
npx shadcn@latest add dialog
```

→ `src/shared/ui/`에 파일이 생깁니다. 필요하면 자유롭게 고칩니다.

---

## 9. 테스트

| 도구            | 역할                  | Spring 비유 |
| --------------- | --------------------- | ----------- |
| Vitest          | 테스트 실행           | JUnit 5     |
| Testing Library | 화면 그리고 클릭·입력 | MockMvc     |
| MSW             | 가짜 API 서버         | WireMock    |

- 테스트 파일은 대상 파일 옆에 `*.test.ts(x)`로 둡니다.
- 가짜 API 기본 응답: `src/test/msw/handlers.ts`
- 테스트마다 다른 응답: 테스트 안에서 `server.use(...)`

```ts
server.use(http.get(API('/api/me'), () => HttpResponse.json(ok({ name: '홍길동' }))));
```

IntelliJ에서 실행하는 방법은 [11장](#11-intellij-설정)을 보세요.

---

## 10. 코드 규칙·Git

자세한 규칙: [`docs/conventions.md`](docs/conventions.md)

### 커밋 메시지 (nova-api와 같은 형식)

```
[Type] 한국어 요약

- 변경 내용
- 변경 내용
```

| Type     | 의미      |
| -------- | --------- |
| Feat     | 기능 추가 |
| Fix      | 버그 수정 |
| Refactor | 구조 개선 |
| Docs     | 문서      |
| Test     | 테스트    |
| Chore    | 설정·빌드 |

- 형식이 틀리면 커밋이 거부됩니다 (`commitlint`).
- 커밋 전에 바뀐 파일을 자동으로 린트·정렬합니다 (`lint-staged`).
- `main`에 직접 커밋하지 않고 **브랜치 → PR**로 진행합니다.

---

## 11. IntelliJ 설정

IntelliJ IDEA **Ultimate**는 JavaScript·TypeScript를 기본 지원합니다.
(Community는 지원하지 않습니다. VS Code나 WebStorm을 쓰세요)

### 처음 한 번

1. **File → Open** 으로 `nova-web` 폴더를 엽니다.
2. **Settings → Languages & Frameworks → Node.js**
   Node interpreter를 24 버전으로 선택합니다.
3. **Settings → Languages & Frameworks → JavaScript → Prettier**
   - `Automatic Prettier configuration` 선택
   - `Run on save` 체크
4. **Settings → Plugins** 에서 `Oxc` 플러그인 설치 (린트 경고를 편집기에 표시)
5. **Settings → Editor → Code Style**
   `Enable EditorConfig support` 체크 (기본 켜짐)

### 테스트 실행

| 방법        | 순서                                            |
| ----------- | ----------------------------------------------- |
| 파일 하나   | 테스트 파일 열기 → `describe` 왼쪽 ▶ 클릭 → Run |
| 테스트 하나 | `it(...)` 왼쪽 ▶ 클릭                           |
| 전체        | `package.json` 열기 → `test:run` 왼쪽 ▶ 클릭    |
| 터미널      | `npm run test:run`                              |

- IntelliJ가 Vitest를 자동으로 인식합니다 (JUnit처럼 초록·빨강 결과 트리).
- 실패하면 결과 창에서 **기대값(Expected)과 실제값(Received)**을 비교해 봅니다.

### 디버깅

- 개발 서버: `package.json`의 `dev` 왼쪽 ▶ → **Debug**
- 테스트: ▶ 대신 🐞 **Debug** 선택 → 중단점(breakpoint)에서 멈춥니다.

---

## 12. 새 프로젝트로 가져가기

1. 이 저장소를 복사 (GitHub **Use this template** 또는 clone 후 `.git` 삭제)
2. `package.json`의 `name`, `description` 변경
3. `.env`의 `VITE_APP_NAME` 변경
4. `src/index.css`의 `--color-primary`를 브랜드 색으로 변경
5. 예시 화면 정리: `src/pages/HomePage.tsx`
6. `public/favicon.svg` 교체
7. `npm install` → `npm run verify` 로 확인

### 지워도 되는 것 / 남겨 둘 것

| 남겨 둘 것 (공통 뼈대)                      | 프로젝트마다 바꿀 것          |
| ------------------------------------------- | ----------------------------- |
| `src/shared/**`                             | `src/pages/**`                |
| `src/app/**`                                | `src/features/**` (auth 제외) |
| `src/features/auth` (nova-api 인증 사용 시) | 번역 문구                     |
| 설정 파일 (`vite`, `tsconfig`, lint 등)     | 색상·로고                     |
