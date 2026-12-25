# nova-api 연동 상세

> [!NOTE]
> 지금 nova-web은 소개 페이지라 API를 부르는 화면이 없습니다. 이 문서는 `shared/`에 남아 있는 연동 코드의 설명이며,
> 로그인·회원가입 화면 예시는 [react-web-template](https://github.com/anonymous7planet/react-web-template)에 있습니다.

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
| `AUTH-400-03` `AUTH-410-01`    | 로그인 실패·탈퇴 회원 | 확인 창 대신 로그인 폼 안에 서버 문구               |
| `AUTH-423-01`                  | 계정 잠김             | 폼 안에 서버 문구 + 비밀번호 찾기 링크              |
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

### 내 정보 · 프로필 수정

화면: `/me`(내 정보), `/me/edit`(프로필 수정), 코드: `src/features/profile/`

| 기능        | API                                   | 내용                                                                                  |
| ----------- | ------------------------------------- | ------------------------------------------------------------------------------------- |
| 내 정보     | `GET /api/auth/v1/members/me`         | 계정(이메일·이름·휴대폰·거주지·약관 동의) + 프로필·관심사·자기소개 (`model/types.ts`) |
| 프로필 수정 | `PUT /api/auth/v1/members/me/profile` | **전체 교체**. 비운 선택 항목은 지워짐. 응답은 바뀐 내 정보 → 캐시에 그대로 넣음      |

- 이메일·이름·휴대폰·생년월일·성별은 바꿀 수 없습니다.
- 수정 폼은 회원가입과 **같은 칸·규칙**을 씁니다 (`ProfileFields`, `profileSchema`, `toProfileRequest` — features/signup).
- 서버는 비운 흡연량·주량을 `0`으로 저장합니다. 수정 폼은 `0`을 빈칸으로 보여 줍니다.
- 내 정보는 `useMyInfo()`로 받고, 로그아웃·세션 만료 때 캐시를 지웁니다.

### 계정 관리 (비밀번호 · 선택 약관 · 탈퇴)

화면: `/me/password`, `/settings`(선택 약관), `/me/withdraw`, 코드: `src/features/account/`

| 기능          | API                                      | 성공 후                                                        |
| ------------- | ---------------------------------------- | -------------------------------------------------------------- |
| 비밀번호 변경 | `PUT /api/auth/v1/members/me/password`   | 응답의 **새 토큰**으로 바꿈 (이 기기 유지, 다른 기기 로그아웃) |
| 선택 약관     | `PUT /api/auth/v1/members/me/agreements` | 내 정보 캐시의 동의 상태를 바꿈                                |
| 탈퇴          | `POST /api/auth/v1/members/me/withdraw`  | 토큰·로그인 상태·캐시를 모두 지우고 로그인 화면으로            |

- 지금 비밀번호가 틀리면 `AUTH-400-06`, 새 비밀번호가 같으면 `AUTH-400-07` → 해당 칸 아래에 서버 문구.
- 필수 약관(이용약관·개인정보)은 철회할 수 없어 설정에 보이지 않습니다 (철회하려면 탈퇴).
- 탈퇴는 확인 창을 한 번 더 거칩니다. 사유는 선택(200자), 비우면 `null`.

### 비밀번호 찾기

화면: `/reset-password`, 코드: `src/features/recovery/` (nova-api `PasswordResetController`, 로그인 없이 호출)

| 순서               | API                                     | 요청                                               | 응답                        |
| ------------------ | --------------------------------------- | -------------------------------------------------- | --------------------------- |
| ① 인증번호 받기    | `POST /api/auth/v1/password/reset/code` | `{ email }`                                        | 없음 (숫자 6자리 메일 발송) |
| ② 새 비밀번호 저장 | `POST /api/auth/v1/password/reset`      | `{ email, code, newPassword, newPasswordConfirm }` | 없음                        |

- **가입 여부와 상관없이 같은 안내**를 보여 줍니다. 서버도 없는 이메일에 같은 200 응답을 줍니다 (다른 사람이 가입 여부를 알아내지 못하게).
- 인증번호는 5분 유효입니다. 화면에 남은 시간을 보여 주고, "다시 받기"는 60초 뒤에 켭니다 (`PASSWORD_RESET_RULE`, 서버와 같은 숫자).
- 성공하면 서버가 **모든 기기를 로그아웃**시키고 토큰을 주지 않습니다. 로그인 화면으로 보냅니다.

| 오류 코드     | 뜻                                     | 화면 처리                                                           |
| ------------- | -------------------------------------- | ------------------------------------------------------------------- |
| `AUTH-400-04` | 인증번호가 틀림                        | 인증번호 칸 아래에 서버 문구                                        |
| `AUTH-400-05` | 만료됐거나 5번 넘게 입력               | 인증번호 칸 아래에 서버 문구, 남은 시간 대신 만료 안내 (다시 받기)  |
| `AUTH-400-07` | 예전과 같은 비밀번호                   | 새 비밀번호 칸 아래에 서버 문구 (같은 인증번호로 다시 보낼 수 있음) |
| `AUTH-429-01` | 요청이 너무 잦음 (60초 간격, 하루 5번) | ① 단계: 이메일 칸 아래, 다시 받기: 알림(토스트)                     |

### 이메일 찾기 (임시 API)

화면: `/find-email`, 코드: `src/features/recovery/`

| 기능        | 임시 API                               | 요청                    | 응답                               |
| ----------- | -------------------------------------- | ----------------------- | ---------------------------------- |
| 이메일 찾기 | `POST /api/auth/v1/members/find-email` | `{ name, phoneNumber }` | `{ maskedEmail }` (서버가 가린 값) |

- ⚠️ **nova-api에 아직 없음.** 테스트(MSW)에서만 동작합니다. 서버에 생기면 `api/recoveryApi.ts`와 `model/types.ts`만 맞춥니다.
- 로그인 없이 쓰는 주소는 서버 게이트웨이 설정 `nova.security.free-paths`에 등록해야 합니다.

### 알림 설정

서버 API가 없어서 **이 기기(localStorage `nova:settings.notification`)에만** 저장합니다 (`src/features/settings/`).
실제 알림 발송·서버 저장은 nova-api에 API가 생긴 뒤 연결합니다.

### 회원가입

`POST /api/auth/v1/signup` (토큰 불필요). 화면: `/signup`(7단계), 코드: `src/features/signup/`

| 항목      | 내용                                                                                                                                                         |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 요청 형식 | `MemberSignupDto.SignupRequest`와 1:1 (`model/types.ts`)                                                                                                     |
| 단계      | ① 계정·연락처 → ② 기본 프로필 → ③ 학력·직업 → ④ 생활·가족 → ⑤ 관심사·자기소개 → ⑥ 프로필 사진(3~5장) → ⑦ 약관 (`SIGNUP_STEPS`)                               |
| 코드 값   | `"M"`, `"A+"`, `"Y"` 처럼 **코드 값**으로 보냄. 체형·MBTI·혈액형·학력·직업·종교·소득·결혼 여부·결혼 계획·형제 순서·관심사는 서버에서 받음 (아래 "서버 코드") |
| 휴대폰    | 숫자만 보냄 (`010-1234-5678` → `01012345678`, 서버 규칙에 하이픈 없음)                                                                                       |
| 비밀번호  | `nova-core` `RegexUtils.PASSWORD_REGEX`와 같은 규칙 (`shared/utils/validation.ts`)                                                                           |
| 본인인증  | CI 필수. 업체 연동 전이라 개발 환경에서만 임시 값 생성 (`api/identityVerification.ts`)                                                                       |
| 선택 항목 | 학교(초·중·고·대)·전공, 위치기반·마케팅 동의. 비운 글자 칸은 `null`로 보냄                                                                                   |
| 목록 항목 | 관심사 1~5개(같은 값은 한 번만), 자기소개 1~3개(제목 100자, 내용 1000자). 서버 오류 `introductions[0].title`은 그 칸에 표시                                  |
| 가입하기  | 요청 2번: ① 가입(사진 제외) → 응답이 **로그인 응답과 같음**(토큰 포함)이라 바로 로그인 ② 고른 사진을 공통 사진 API로 올림 → 홈                               |
| 사진 실패 | 계정은 이미 생겼으므로 가입 화면에 남아 고른 사진으로 "사진 다시 올리기" (`SignupForm`)                                                                      |
| 중복      | 이메일·CI `AUTH-409-01`, 휴대폰 `AUTH-409-02`, 닉네임 `AUTH-409-03` → 서버 문구로 경고창                                                                     |

#### 가입 인원 마감

화면: `/signup`, 코드: `model/availability.ts`, `useSignupAvailability` (nova-api `SignupLimitController`)

| 순서             | 내용                                                                                                                                    |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| ① 화면을 열 때   | `GET /api/auth/v1/signup/availability` → `{ maleAvailable, femaleAvailable, otherAvailable, dailyAvailable }` (인원수는 알려 주지 않음) |
| ② 오늘 자리 없음 | 가입 폼 대신 "오늘 가입이 마감되었습니다" 안내 (`signupClosedReason` = `'daily'`)                                                       |
| ③ 모든 성별 마감 | "가입 정원이 모두 찼습니다" 안내 (`'quota'`)                                                                                            |
| ④ 일부 성별 마감 | 그 성별을 "(마감)"으로 표시하고 고를 수 없게 함 (`isGenderAvailable`)                                                                   |
| ⑤ 조회 실패      | 막지 않고 가입 진행 (가입할 때 서버가 다시 검사)                                                                                        |

조회한 뒤 자리가 찰 수 있어서, 서버는 인증번호 요청과 가입 때 다시 검사합니다.

| 오류 코드     | 뜻             | 화면 처리                                                                                      |
| ------------- | -------------- | ---------------------------------------------------------------------------------------------- |
| `AUTH-409-05` | 성별 정원이 참 | 인증번호 요청: 이메일 인증 칸 아래 / 가입: ② 단계 성별 칸 아래. 가입 가능 여부를 다시 받음     |
| `AUTH-409-06` | 오늘 인원이 참 | 인증번호 요청: 이메일 인증 칸 아래 / 가입: 경고창. 가입 가능 여부를 다시 받아 마감 안내로 바뀜 |

#### 가입 이메일 인증

화면: 회원가입 ① 계정 단계의 "이메일 인증" 칸, 코드: `components/EmailVerificationField.tsx` (nova-api `SignupEmailController`)

| 순서            | API                                     | 요청                                 | 응답                                              |
| --------------- | --------------------------------------- | ------------------------------------ | ------------------------------------------------- |
| ① 인증번호 받기 | `POST /api/auth/v1/signup/email/code`   | `{ email }`                          | 없음 (숫자 6자리 메일, 5분 유효)                  |
| ② 번호 확인     | `POST /api/auth/v1/signup/email/verify` | `{ email, code }`                    | `{ emailVerificationToken }` (확인증, 1시간 유효) |
| ③ 가입          | `POST /api/auth/v1/signup`              | 본문에 `emailVerificationToken` 포함 | 로그인 응답                                       |

- 웹은 **항상** 이메일 인증을 받습니다. 서버는 설정 `nova.auth.signup.email-verification-required`를 켰을 때만 확인증을 검사합니다(기본 꺼짐).
- 인증한 뒤 이메일을 바꾸면 확인증을 지우고 처음부터 다시 인증합니다 (서버가 인증한 이메일과 가입 이메일이 같은지 검사).
- 남은 시간과 "다시 받기"(60초 뒤)는 공통 규칙 `VERIFICATION_CODE_RULE`·`useCountdown`을 씁니다 (비밀번호 찾기와 같음).

| 오류 코드                     | 뜻                                 | 화면 처리                 |
| ----------------------------- | ---------------------------------- | ------------------------- |
| `AUTH-409-01`                 | 이미 가입한 이메일                 | 이메일 칸 아래            |
| `AUTH-403-01`                 | 탈퇴 후 다시 가입할 수 없는 이메일 | 이메일 칸 아래            |
| `AUTH-400-04` · `AUTH-400-05` | 번호 틀림 · 만료(5번 넘게 입력)    | 인증번호 칸 아래          |
| `AUTH-429-01`                 | 요청이 너무 잦음                   | 이메일 인증 칸 아래       |
| `AUTH-400-10`                 | (가입 때) 확인증이 없거나 만료됨   | ① 단계로 돌아가 다시 인증 |

### 서버 코드

| 종류                     | 주소 (토큰 불필요)                       | 훅              | 예                                          |
| ------------------------ | ---------------------------------------- | --------------- | ------------------------------------------- |
| 시스템 코드 (서버 enum)  | `GET /api/system/v1/codes/enums/{이름}`  | `useEnumCodes`  | 체형·MBTI·결혼 여부                         |
| DB 공통 코드 그룹 (트리) | `GET /api/system/v1/codes/groups/{그룹}` | `useGroupCodes` | 관리자가 DB에서 관리하는 코드 (예: `HOBBY`) |

코드: `shared/api/enumCodes.ts`, `shared/hooks/useEnumCodes.ts`, `shared/hooks/useGroupCodes.ts`, 트리 도우미 `shared/utils/codeTree.ts`

- 이름은 서버 enum 이름에서 `Code`를 뺀 것입니다 (`BodyTypeCode` → `bodyType`, `HobbyCode` → `hobby`).
- 한 번 받으면 다시 받지 않습니다 (`staleTime: Infinity`, 언어마다 따로 기억).
- 표시 이름(`desc`, `codeName`)은 서버가 **요청 언어**(`Accept-Language`)로 줍니다. 화면 언어를 바꾸면 그 언어로 다시 받습니다 (queryKey 에 언어 포함). 다시 받는 동안에는 이전 목록을 보여 줍니다.
- DB 공통 코드는 그 언어 이름이 비어 있으면 서버가 `null`을 줄 수 있습니다. 화면에는 코드 ID를 대신 보여 줍니다.
- 그룹 코드는 `{ codeId, codeName, children }` 트리입니다. 최상위는 `options`, 하위는 `childOptionsOf(코드 ID)`로 고릅니다.
- 서버에서 받는 코드: `bodyType` `mbti` `bloodType` `educationLevel` `jobCategory` `religion` `incomeRange` `maritalStatus` `marriagePlan` `siblingOrder` `hobby`.
- 앱 안의 코드를 쓰는 것(4개 언어 번역): 성별·예/아니오(`shared/api/codes.ts`, 화면 곳곳에서 바로 써야 함), 시/도(`features/signup/model/codes.ts`, 서버 코드 API에 없음).
- 서버 코드 칸의 검사는 "비었는지"만 봅니다. 목록에 있는 값인지는 서버가 검사합니다.
- 테스트의 가짜 응답: `src/test/msw/codes.ts` (서버 값과 같게 유지).

### 프로필 사진

`PUT·GET /api/auth/v1/members/me/profile-images` (토큰 필요). 화면: `/signup`(가입 때 고르기), `/me`(보기), `/me/photos`(보기·올리기), 코드: `src/features/photo/`

- 파일 업로드 API라 가입과 사진 관리가 함께 씁니다. 그래서 가입 API와 나뉘어 있습니다.

- 3~5장을 `multipart/form-data`의 `files`로 보내 **전체 교체**합니다. 보낸 순서가 노출 순서, 첫 장이 대표입니다.
- 사진 보기도 토큰이 필요합니다. 목록의 `url`을 `http.download`로 받아 임시 주소(`URL.createObjectURL`)로 보여 줍니다 (`useProfileImage`). 한 번 받은 사진은 다시 받지 않습니다.
- JPEG·PNG, 장당 10MB까지. 올리기 전에 웹에서도 검사합니다 (`model/profileImage.ts`).
- 파일 업로드(`FormData`)는 공통 클라이언트가 JSON 헤더를 지우고 보냅니다 (`shared/api/client.ts`). 브라우저가 multipart 경계(boundary)를 붙입니다.

## 7. nova-api 쪽에 확인이 필요한 점

| 항목            | 내용                                                                                       |
| --------------- | ------------------------------------------------------------------------------------------ |
| 이메일 찾기 API | 이메일 찾기 API가 없습니다. 웹은 임시 주소로 만들어 두었습니다 (비밀번호 찾기는 연결 완료) |
| 알림 설정 API   | 알림 설정을 서버에 저장하는 API가 없습니다. 지금은 기기에만 저장합니다                     |
