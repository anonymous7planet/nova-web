/**
 * 프론트에서 따로 처리해야 하는 오류 코드 모음
 *
 * 출처: nova-api `docs/api-client-guide.md` 4장 "자주 처리해야 하는 오류"
 * 오류 코드 형식: `{모듈}-{HTTP 상태}-{순번}`
 */
export const ErrorCode = {
  /** X-Nova-Secret 헤더가 없거나 다름 */
  MISSING_APP_SECRET: 'COMMON-403-00',
  /** 요청이 너무 많음 → Retry-After 초만큼 기다린 뒤 재시도 */
  TOO_MANY_REQUESTS: 'COMMON-429-00',
  /** 서비스가 잠시 끊긴 상태 → 10초쯤 뒤 다시 시도 */
  SERVICE_UNAVAILABLE: 'GATEWAY-503-02',
  /** 서비스 응답 시간 초과. 서버에서는 처리됐을 수 있으니 저장 요청은 자동 재시도 금지 */
  GATEWAY_TIMEOUT: 'COMMON-504-00',

  // ── 프론트에서 만드는 코드 (서버 응답이 없을 때) ──
  /** 네트워크 끊김, 서버에 닿지 못함 */
  NETWORK_ERROR: 'CLIENT-000-01',
  /** 요청 제한 시간 초과 (axios timeout) */
  REQUEST_TIMEOUT: 'CLIENT-000-02',
  /** 서버 응답이 NovaResponse 형식이 아님 */
  UNKNOWN_ERROR: 'CLIENT-000-99',
} as const;
export type KnownErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

/** 오류 코드에서 HTTP 상태 부분을 꺼낸다. 예: 'AUTH-400-03' → 400 */
export function getStatusFromCode(code: string): number | null {
  const status = Number(code.split('-')[1]);
  return Number.isInteger(status) && status > 0 ? status : null;
}
