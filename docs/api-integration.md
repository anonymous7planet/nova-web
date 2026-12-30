# nova-api 연동 상세

> [!NOTE]
> 공지·FAQ·팝업·1:1 문의 화면이 아래 코드를 씁니다.
> 로그인·토큰 연동 예시는 [react-web-template](https://github.com/anonymous7planet/react-web-template)에 있습니다.

nova-api [`docs/api-client-guide.md`](https://github.com/anonymous7planet/nova-api/blob/main/docs/api-client-guide.md)를 프론트 코드에 어떻게 옮겼는지 정리한 문서입니다.
서버 규칙이 바뀌면 그 문서를 먼저 확인하고 여기와 코드를 함께 고칩니다.

---

## 1. 요청이 나가는 길

```
화면 → http.get/post (shared/api/http.ts)
     → apiClient 요청 인터셉터 (shared/api/client.ts)
        · 공통 헤더 추가
     → 게이트웨이 (8080)
     → 서비스 (auth, system …)
```

- 모든 요청은 **게이트웨이**로 보냅니다. 서비스(9000~)를 직접 부르지 않습니다.
- 경로는 `/api/{서비스}/v1/...` 형식입니다. 예: `/api/system/v1/notices`

## 2. 공통 헤더

| 헤더              | 값          | 출처                     |
| ----------------- | ----------- | ------------------------ |
| `X-Nova-Secret`   | 앱 구분 값  | `VITE_NOVA_SECRET`       |
| `X-Device-Id`     | 기기 UUID   | `shared/api/deviceId.ts` |
| `X-Device-Type`   | `WEB`       | 고정                     |
| `X-Os-Type`       | Windows 등  | userAgent                |
| `X-App-Version`   | 앱 버전     | `package.json`           |
| `Accept-Language` | ko·en·ja·zh | 현재 언어                |

- 로그인 기능이 없어 `Authorization` 헤더는 붙이지 않습니다. **로그인 없이 열린 API만** 부를 수 있습니다.

## 3. 요청·응답 형식

### 요청 본문

```json
{ "body": { "title": "제목" } }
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
    "code": "SYSTEM-404-04",
    "message": "찾을 수 없습니다.",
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

서버가 `violations: [{ field: 'title', message: '…' }]`를 보내면 `title` 입력칸 아래에 표시됩니다.

서버 필드 이름이 폼과 다르면 `applyServerViolations`의 `mapField` 옵션으로 바꿉니다.

## 5. 오류 코드별 자동 처리

| 코드            | 상황                  | 자동 처리                                           |
| --------------- | --------------------- | --------------------------------------------------- |
| `COMMON-429-00` | 요청 과다             | **GET만** `Retry-After`초 뒤 1번 재시도 (10초 이하) |
| `COMMON-504-00` | 서비스 응답 시간 초과 | **재시도하지 않음** (서버에서 처리됐을 수 있음)     |
| 5xx·네트워크    | 서버·연결 오류        | 조회(useQuery)만 1번 재시도                         |

코드 목록: `src/shared/api/errorCodes.ts`

## 6. 서버 코드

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
- 테스트의 가짜 응답: `src/test/msw/codes.ts` (서버 값과 같게 유지).

## 7. 화면에서 쓰는 API

| 기능      | 주소                                                                  | 알아 둘 것                                                              |
| --------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| 공지      | `GET /api/system/v1/notices?site=NOVA_WEB&page=&size=`, `/{noticeId}` | 없는 공지 404 `SYSTEM-404-04`                                           |
| 팝업·배너 | `GET /api/system/v1/displays?site=NOVA_WEB`                           | 실패해도 소개 화면은 보임. 링크는 `/...`·https 만                       |
| FAQ       | `GET /api/system/v1/faqs?site=NOVA_WEB`                               | 전체를 받아 화면에서 분류                                               |
| 문의      | `POST /api/member/v1/guest-inquiries`                                 | 하루 5건 초과 429 `MEMBER-429-01`                                       |
| 답변 확인 | `POST /api/member/v1/guest-inquiries/lookup`                          | 404 `MEMBER-404-11`, 429 `MEMBER-429-02`. 번호·비밀번호를 저장하지 않음 |

## 8. 보안

- 비밀 값(비밀번호·키·토큰)은 코드·`.env`·로그에 넣지 않습니다.
- `dangerouslySetInnerHTML`은 쓰지 않습니다.
