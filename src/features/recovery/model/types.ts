/**
 * 이메일 찾기·비밀번호 찾기 요청·응답 타입
 *
 * ⚠️ nova-api에 아직 이 API가 없다. 서버 DTO가 정해지면 이름·형식을 1:1로 맞춘다.
 * (`docs/api-integration.md` 7장)
 */

/** 이메일 찾기 요청 */
export interface FindEmailRequest {
  name: string;
  /** 숫자만 (예: 01012345678) */
  phoneNumber: string;
}

/** 이메일 찾기 응답. 개인정보 보호를 위해 서버가 가린 이메일을 준다 (예: ho*****@nova.com) */
export interface FindEmailResponse {
  maskedEmail: string;
}

/** 비밀번호 재설정 메일 요청 */
export interface PasswordResetRequest {
  email: string;
}
