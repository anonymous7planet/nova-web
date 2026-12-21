/**
 * nova-api 공통 요청·응답 타입
 *
 * nova-api `nova-core` 의 아래 클래스와 1:1 로 맞춘다. 서버가 바뀌면 여기도 함께 고친다.
 * - `NovaRequest<T>`        → {@link NovaRequest}
 * - `NovaResponse<T>`       → {@link NovaResponse}
 * - `NovaErrorResponse`     → {@link NovaErrorResponse}
 * - `DisplayTypeCode`       → {@link DisplayType}
 *
 * 자세한 규칙: nova-api `docs/api-client-guide.md`
 */

/**
 * 오류 문구를 보여 주는 방식 (nova-api `DisplayTypeCode`)
 *
 * | 값 | 화면 처리 |
 * |---|---|
 * | TOAST | 잠깐 떴다 사라지는 안내 |
 * | ALERT | 확인 버튼이 있는 경고창 |
 * | CONFIRM | 확인·취소를 고르는 창 |
 * | PAGE | 오류 페이지로 이동 |
 * | LOG / NONE | 화면에 보여 주지 않음 |
 */
export const DisplayType = {
  TOAST: 'TOAST',
  ALERT: 'ALERT',
  CONFIRM: 'CONFIRM',
  PAGE: 'PAGE',
  LOG: 'LOG',
  NONE: 'NONE',
} as const;
export type DisplayType = (typeof DisplayType)[keyof typeof DisplayType];

/** 입력값 오류 하나 (입력칸 아래에 표시한다) */
export interface Violation {
  field: string;
  message: string;
}

/** 오류 정보 (`NovaResponse.error`) */
export interface NovaErrorResponse {
  /** 오류 코드 `{모듈}-{HTTP 상태}-{순번}` 예: AUTH-400-03. **화면 분기는 이 값으로 한다** */
  code: string;
  /** 사용자에게 보여 줄 문구 (요청 언어로 온다) */
  message: string;
  displayType: DisplayType;
  violations: Violation[];
}

/** 모든 API 응답 형식 (성공·실패 공통) */
export interface NovaResponse<T> {
  success: boolean;
  message: string | null;
  /** 성공 시 결과 (없으면 null) */
  data: T | null;
  /** 요청 추적 ID. 문의·버그 신고 때 함께 전달한다 */
  traceId: string | null;
  spanId: string | null;
  path: string | null;
  /** 성공 시 null */
  error: NovaErrorResponse | null;
  /** 서버 시각 (LocalDateTime 문자열) */
  timestamp: string;
}

/**
 * 요청 본문 형식. POST·PUT·PATCH 본문은 `{ body: ... }` 로 감싼다.
 * `http.post()` 등이 자동으로 감싸므로 직접 만들 일은 거의 없다.
 */
export interface NovaRequest<T> {
  body: T;
}

/** 값이 NovaResponse 형식인지 확인한다 */
export function isNovaResponse(value: unknown): value is NovaResponse<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    typeof (value as { success: unknown }).success === 'boolean'
  );
}
