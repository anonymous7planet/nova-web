/**
 * 이메일 찾기·비밀번호 찾기 API
 *
 * ⚠️ **임시 주소**: nova-api에 아직 없는 API다. 지금은 테스트(MSW)에서만 동작한다.
 * 서버에 API가 생기면 아래 주소와 `model/types.ts` 만 맞추면 된다.
 *
 * 주소는 nova-api 회원 API(`/api/auth/v1/members/...`) 형식을 따랐다.
 * 로그인 없이 쓰는 주소는 서버 게이트웨이 설정(`nova.security.free-paths`)에 등록해야 한다.
 *
 * | 이름 | 메서드·주소 | 인증 |
 * |---|---|---|
 * | findEmail | POST /api/auth/v1/members/find-email | 불필요 |
 * | requestPasswordReset | POST /api/auth/v1/members/password-reset | 불필요 |
 *
 * @example
 * const { maskedEmail } = await recoveryApi.findEmail({ name: '홍길동', phoneNumber: '01012345678' });
 */
import { http } from '@/shared/api/http';
import type { FindEmailRequest, FindEmailResponse, PasswordResetRequest } from '../model/types';

export const RECOVERY_API = {
  FIND_EMAIL: '/api/auth/v1/members/find-email',
  PASSWORD_RESET: '/api/auth/v1/members/password-reset',
} as const;

export const recoveryApi = {
  findEmail: (request: FindEmailRequest) =>
    http.post<FindEmailResponse, FindEmailRequest>(RECOVERY_API.FIND_EMAIL, request, {
      skipAuth: true,
    }),
  requestPasswordReset: (request: PasswordResetRequest) =>
    http.post<null, PasswordResetRequest>(RECOVERY_API.PASSWORD_RESET, request, {
      skipAuth: true,
    }),
};
