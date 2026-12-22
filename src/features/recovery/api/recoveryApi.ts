/**
 * 이메일 찾기·비밀번호 찾기 API
 *
 * ⚠️ **임시 주소**: nova-api에 아직 없는 API다. 지금은 테스트(MSW)에서만 동작한다.
 * 서버에 API가 생기면 아래 주소와 `model/types.ts` 만 맞추면 된다.
 *
 * 주소 규칙 (nova-api `SecurityConstants.PUBLIC_API_PATTERNS`):
 * 로그인 없이 쓰는 API는 `/api/{서비스}/v1/{리소스}/public/...` 아래에 둔다.
 * 게이트웨이가 이 형태를 인증 없이 통과시키므로 화이트리스트를 따로 추가하지 않아도 된다.
 *
 * | 이름 | 메서드·주소 | 인증 |
 * |---|---|---|
 * | findEmail | POST /api/auth/v1/member/public/find-email | 불필요 |
 * | requestPasswordReset | POST /api/auth/v1/member/public/password-reset | 불필요 |
 *
 * @example
 * const { maskedEmail } = await recoveryApi.findEmail({ name: '홍길동', phoneNumber: '01012345678' });
 */
import { http } from '@/shared/api/http';
import type { FindEmailRequest, FindEmailResponse, PasswordResetRequest } from '../model/types';

export const RECOVERY_API = {
  FIND_EMAIL: '/api/auth/v1/member/public/find-email',
  PASSWORD_RESET: '/api/auth/v1/member/public/password-reset',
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
