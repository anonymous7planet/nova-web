# nova-api 연동 상세

nova-api [`docs/api-client-guide.md`](https://github.com/anonymous7planet/nova-api/blob/main/docs/api-client-guide.md)를 프론트 코드에 어떻게 옮겼는지 정리한 문서입니다.
서버 규칙이 바뀌면 그 문서를 먼저 확인하고 여기와 코드를 함께 고칩니다.

---

## 1. 요청이 나가는 길

```
화면 → http.get/post (shared/api/http.ts)
     → apiClient 요청 인터셉터 (shared/api/client.ts)
        · 공통 헤더 추가
        · Authorization 추가
     → 게이트웨이 (8080)
     → 서비스 (auth, system …)
```

- 모든 요청은 **게이트웨이**로 보냅니다. 서비스(9000~)를 직접 부르지 않습니다.
- 경로는 `/api/{서비스}/v1/...` 형식입니다. 예: `/api/auth/v1/login`

## 2. 공통 헤더

| 헤더              | 값          | 출처                      |
| ----------------- | ----------- | ------------------------- |
| `X-Nova-Secret`   | 앱 구분 값  | `VITE_NOVA_SECRET`        |
| `X-Device-Id`     | 기기 UUID   | `shared/auth/deviceId.ts` |
| `X-Device-Type`   | `WEB`       | 고정                      |
| `X-Os-Type`       | Windows 등  | userAgent                 |
| `X-App-Version`   | 앱 버전     | `package.json`            |
| `Accept-Language` | ko·en·ja·zh | 현재 언어                 |
| `Authorization`   | `Bearer …`  | 메모리 토큰               |

- 로그인처럼 인증이 필요 없는 요청은 `{ skipAuth: true }`를 줍니다.

## 3. 요청·응답 형식

### 요청 본문

```json
{ "body": { "email": "user@example.com", "password": "********" } }
```

`http.post(url, data)`가 `data`를 자동으로 `{ body: data }`로 감쌉니다.
파일 업로드(`FormData`)는 감싸지 않습니다.

### 응답

```json
{
  "success": false,
  "data": null,
  "traceId": "4bf9…",
  "error": {
    "code": "AUTH-400-03",
    "message": "아이디 또는 비밀번호가 올바르지 않습니다.",
    "displayType": "TOAST",
    "violations": []
  }
}
```

| 결과 | `http.*` 동작         |
| ---- | --------------------- |
| 성공 | `data`만 돌려줌       |
| 실패 | `NovaApiError`를 던짐 |

`NovaApiError`가 가진 값:

| 속성          | 설명                                |
| ------------- | ----------------------------------- |
| `code`        | 오류 코드. **화면 분기는 이것으로** |
| `message`     | 사용자에게 보여 줄 문구             |
| `displayType` | 보여 주는 방식                      |
| `violations`  | 입력칸별 오류                       |
| `status`      | HTTP 상태 (응답 없으면 0)           |
| `traceId`     | 문의 번호                           |
| `retryAfter`  | 429일 때 대기 초                    |

## 4. 오류 표시 (`displayType`)

TanStack Query로 보낸 요청이 실패하면 **자동으로** 아래처럼 보여 줍니다.

| displayType  | 처리                                   |
| ------------ | -------------------------------------- |
| `TOAST`      | 토스트 + 문의 번호                     |
| `ALERT`      | 경고창                                 |
| `CONFIRM`    | 경고창 (결과가 필요하면 화면에서 처리) |
| `PAGE`       | `/error` 화면으로 이동                 |
| `LOG`·`NONE` | 표시 안 함                             |

화면에서 직접 처리하고 싶으면:

```ts
useMutation({
  mutationFn: ...,
  meta: { skipGlobalErrorHandler: true },
  onError: (e) => { ... },
});
```

### 입력칸 오류 연결

```ts
onError: (e) => {
  if (!applyServerViolations(e, setError)) handleApiError(e);
},
```

서버가 `violations: [{ field: 'email', message: '…' }]`를 보내면 `email` 입력칸 아래에 표시됩니다.

서버 필드 이름이 폼과 다르면 `mapField`로 바꿉니다. 예: 서버의 비밀번호 일치 검사(`isPasswordMatch()`)는 `passwordMatch`로 오므로 `passwordConfirm` 칸에 붙입니다.

```ts
applyServerViolations(e, setError, { mapField: toSignupField });
```

## 5. 오류 코드별 자동 처리

| 코드                           | 상황                  | 자동 처리                                           |
| ------------------------------ | --------------------- | --------------------------------------------------- |
| `GATEWAY-401-04`               | access 만료           | 재발급 후 1번 재시도                                |
| `GATEWAY-401-02` `-03`         | 토큰 오류·없음        | 토큰 삭제 → 로그인 화면                             |
| `AUTH-401-03`~`06`             | 재발급 실패           | 토큰 삭제 → 로그인 화면                             |
| `GATEWAY-403-04` `AUTH-403-04` | 이용 정지             | 토큰 삭제 → 로그인 화면                             |
| `COMMON-429-00`                | 요청 과다             | **GET만** `Retry-After`초 뒤 1번 재시도 (10초 이하) |
| `COMMON-504-00`                | 서비스 응답 시간 초과 | **재시도하지 않음** (서버에서 처리됐을 수 있음)     |
| 5xx·네트워크                   | 서버·연결 오류        | 조회(useQuery)만 1번 재시도                         |

코드 목록: `src/shared/api/errorCodes.ts`

## 6. 로그인·토큰

### 로그인

```
POST /api/auth/v1/login
헤더: X-Device-Id (필수)
본문: { "body": { "email", "password" } }
응답 data: { email, name, gender, tokenInfo }
```

`tokenInfo`:

| 필드                    | 설명                  |
| ----------------------- | --------------------- |
| `accessToken`           | API 호출용            |
| `expiresIn`             | access 남은 시간(초)  |
| `refreshToken`          | 재발급용              |
| `refreshTokenExpiresIn` | refresh 남은 시간(초) |

### 저장 위치

| 값                    | 위치                          | 새로고침 후              |
| --------------------- | ----------------------------- | ------------------------ |
| access token          | 메모리                        | 사라짐 → 재발급으로 복원 |
| refresh token         | localStorage (만료 시간 포함) | 유지                     |
| 사용자 정보 (이름 등) | localStorage                  | 유지                     |
| 기기 ID               | localStorage                  | 유지                     |

### 앱을 열 때 (`useAuthBootstrap`)

1. refresh token 없음 → 로그인 안 됨
2. 있음 → 재발급 요청
3. 성공 → 로그인됨 / 실패 → 토큰 삭제, 로그인 안 됨

### 로그아웃

| 종류      | API                                              | 인증   |
| --------- | ------------------------------------------------ | ------ |
| 현재 기기 | `POST /api/auth/v1/logout` (본문에 refreshToken) | 불필요 |
| 모든 기기 | `POST /api/auth/v1/logout/all`                   | 필요   |

현재 기기 로그아웃은 서버 요청이 실패해도 브라우저의 토큰은 지웁니다.

화면: 상단 바의 로그아웃 버튼(현재 기기), `/me`(내 정보)의 두 버튼. 모든 기기 로그아웃은 확인 창을 거칩니다.

### 내 정보

nova-api에 "내 정보 조회" API가 없어서, `/me` 화면은 **로그인 응답**(`email`·`name`·`gender`)을 저장해 둔 값(`useAuthStore`의 `user`)으로 보여 줍니다.
조회 API가 생기면 `useQuery`로 서버에서 받아 오도록 바꿉니다.

### 내 정보 변경 (임시 API)

화면: `/me/edit`, 코드: `src/features/profile/`

| 항목        | 내용                                                                                                  |
| ----------- | ----------------------------------------------------------------------------------------------------- |
| API         | ⚠️ **nova-api에 아직 없음.** 임시로 `PUT /api/auth/v1/member/me`로 정해 두었고 테스트(MSW)에서만 동작 |
| 메서드      | 게이트웨이 CORS가 `PATCH`를 막아서 `PUT` 사용                                                         |
| 요청        | `{ name, phoneNumber, city, district }`. **null인 항목은 바꾸지 않음** (`model/types.ts`)             |
| 성공 후     | 응답의 `name`으로 `useAuthStore`의 `user.name`도 바꿈                                                 |
| 서버 생기면 | `api/profileApi.ts`의 주소와 `model/types.ts`만 서버 DTO에 맞춤                                       |

### 이메일 찾기 · 비밀번호 찾기 (임시 API)

화면: `/find-email`, `/reset-password`, 코드: `src/features/recovery/`

| 기능          | 임시 API                                         | 요청                    | 응답                               |
| ------------- | ------------------------------------------------ | ----------------------- | ---------------------------------- |
| 이메일 찾기   | `POST /api/auth/v1/member/public/find-email`     | `{ name, phoneNumber }` | `{ maskedEmail }` (서버가 가린 값) |
| 비밀번호 찾기 | `POST /api/auth/v1/member/public/password-reset` | `{ email }`             | 없음 (재설정 안내 메일 발송)       |

- 주소는 nova-api 규칙을 따랐습니다. 로그인 없이 쓰는 API는 `/api/{서비스}/v1/{리소스}/public/...` 아래에 두면 게이트웨이가 인증 없이 통과시킵니다 (`SecurityConstants.PUBLIC_API_PATTERNS`). 리소스 이름은 `/v1/code`처럼 단수(`member`)로 씁니다.
- ⚠️ **nova-api에 아직 없음.** 테스트(MSW)에서만 동작합니다. 서버에 생기면 `api/recoveryApi.ts`와 `model/types.ts`만 맞춥니다.
- 비밀번호 찾기는 **가입 여부와 상관없이 같은 안내**를 보여 줍니다. 서버도 없는 이메일에 오류를 주지 않는 것을 권장합니다 (다른 사람이 가입 여부를 알아내지 못하게).

### 알림 설정

서버 API가 없어서 **이 기기(localStorage `nova:settings.notification`)에만** 저장합니다 (`src/features/settings/`).
실제 알림 발송·서버 저장은 nova-api에 API가 생긴 뒤 연결합니다.

### 회원가입

`POST /api/auth/v1/signup` (토큰 불필요). 화면: `/signup`, 코드: `src/features/signup/`

| 항목      | 내용                                                                                   |
| --------- | -------------------------------------------------------------------------------------- |
| 요청 형식 | `MemberSignupDto.SignupRequest`와 1:1 (`model/types.ts`)                               |
| 코드 값   | `"M"`, `"A+"`, `"UNIVERSITY"`, `"Y"` 처럼 **코드 값**으로 보냄 (`model/codes.ts`)      |
| 휴대폰    | 숫자만 보냄 (`010-1234-5678` → `01012345678`, 서버 규칙에 하이픈 없음)                 |
| 비밀번호  | `nova-core` `RegexUtils.PASSWORD_REGEX`와 같은 규칙 (`shared/utils/validation.ts`)     |
| 본인인증  | CI 필수. 업체 연동 전이라 개발 환경에서만 임시 값 생성 (`api/identityVerification.ts`) |
| 가입 후   | 계정이 `PENDING`(승인 대기)이라 바로 로그인할 수 없음 → 완료 안내 화면을 보여 줌       |
| 중복      | 이메일·CI 중복 `AUTH-409-01`, 휴대폰 중복 `AUTH-409-02` → 서버 문구로 경고창           |

## 7. nova-api 쪽에 확인이 필요한 점

| 항목                     | 내용                                                                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| CORS `PATCH`             | 게이트웨이 CORS가 GET·POST·PUT·DELETE만 허용합니다. `http.patch`를 쓰려면 추가가 필요합니다                                                                              |
| refresh token 주석       | `TokenController` 주석은 "cookie(HttpOnly)"라고 되어 있지만, 실제 구현은 본문으로 주고받습니다. 이 프로젝트는 **실제 구현**을 따릅니다                                   |
| 필수 약관 검사           | 회원가입 DTO는 약관 동의를 `@NotNull`로만 검사해 필수 약관에 `"N"`을 보내도 가입됩니다. 웹은 필수 3개를 체크해야 보내지만, 서버에서도 `"Y"`인지 검사하는 것을 권장합니다 |
| 내 정보 조회·변경 API    | 로그인한 사용자 정보를 받아 오거나 바꾸는 API가 없습니다. 조회는 로그인 응답 값으로 대신하고, 변경은 임시 주소(`PUT /api/auth/v1/member/me`)로 만들어 두었습니다         |
| 이메일·비밀번호 찾기 API | 이메일 찾기, 비밀번호 재설정 메일 API가 없습니다. 웹은 임시 주소로 만들어 두었습니다                                                                                     |
| 알림 설정 API            | 알림 설정을 서버에 저장하는 API가 없습니다. 지금은 기기에만 저장합니다                                                                                                   |
| CORS 허용 출처           | 현재 모든 출처(`*`)를 허용합니다. 운영에서는 웹 주소만 허용하도록 좁히는 것을 권장합니다                                                                                 |
