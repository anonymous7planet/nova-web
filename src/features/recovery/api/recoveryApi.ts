/**
 * 이메일 찾기·비밀번호 찾기 API (로그인 없이 호출)
 *
 * | 이름 | 메서드·주소 | 비고 |
 * |---|---|---|
 * | findEmail | POST /api/auth/v1/members/find-email | ⚠️ 임시 주소 (nova-api에 아직 없음, 테스트에서만 동작) |
 * | requestResetCode | POST /api/auth/v1/password/reset/code | 이메일로 숫자 6자리 인증번호 발송 |
 * | resetPassword | POST /api/auth/v1/password/reset | 인증번호 확인 후 새 비밀번호 저장 |
 *
 * 비밀번호 찾기 규칙 (nova-api `PasswordResetController`)
 * - 가입하지 않은 이메일이어도 같은 성공 응답이다 (가입 여부를 알려 주지 않음).
 * - 인증번호는 5분 유효, 5번까지 입력. 다시 받기는 60초 간격, 이메일 하나로 하루 5번.
 * - 바꾸면 모든 기기가 로그아웃된다. 토큰을 주지 않으므로 새 비밀번호로 다시 로그인한다.
 *
 * @example
 * await recoveryApi.requestResetCode({ email: 'hong@nova.com' });
 * await recoveryApi.resetPassword({ email, code: '123456', newPassword, newPasswordConfirm });
 */
import { http } from '@/shared/api/http';
import { VERIFICATION_CODE_RULE } from '@/shared/utils/validation';
import type {
  FindEmailRequest,
  FindEmailResponse,
  PasswordResetCodeRequest,
  PasswordResetRequest,
} from '../model/types';

export const RECOVERY_API = {
  FIND_EMAIL: '/api/auth/v1/members/find-email',
  PASSWORD_RESET_CODE: '/api/auth/v1/password/reset/code',
  PASSWORD_RESET: '/api/auth/v1/password/reset',
} as const;

/** 서버 오류 코드 */
export const RECOVERY_ERROR = {
  /** 인증번호가 틀림 */
  CODE_INVALID: 'AUTH-400-04',
  /** 인증번호가 만료됐거나 5번 넘게 입력함 → 다시 받아야 함 */
  CODE_EXPIRED: 'AUTH-400-05',
  /** 새 비밀번호가 예전과 같음 */
  SAME_AS_OLD_PASSWORD: 'AUTH-400-07',
  /** 인증번호 요청이 너무 잦음 (60초 간격, 하루 5번) */
  TOO_MANY_REQUESTS: 'AUTH-429-01',
} as const;

/** 서버와 맞춘 비밀번호 찾기 숫자 (이메일 인증 공통 규칙과 같음) */
export const PASSWORD_RESET_RULE = {
  CODE_LENGTH: VERIFICATION_CODE_RULE.LENGTH,
  CODE_VALID_SECONDS: VERIFICATION_CODE_RULE.VALID_SECONDS,
  RESEND_COOLDOWN_SECONDS: VERIFICATION_CODE_RULE.RESEND_COOLDOWN_SECONDS,
} as const;

export const recoveryApi = {
  findEmail: (request: FindEmailRequest) =>
    http.post<FindEmailResponse, FindEmailRequest>(RECOVERY_API.FIND_EMAIL, request, {
      skipAuth: true,
    }),
  requestResetCode: (request: PasswordResetCodeRequest) =>
    http.post<null, PasswordResetCodeRequest>(RECOVERY_API.PASSWORD_RESET_CODE, request, {
      skipAuth: true,
    }),
  resetPassword: (request: PasswordResetRequest) =>
    http.post<null, PasswordResetRequest>(RECOVERY_API.PASSWORD_RESET, request, {
      skipAuth: true,
    }),
};
