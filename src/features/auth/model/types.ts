/**
 * 인증 관련 타입 (nova-api auth 서비스 DTO 와 1:1)
 *
 * - `UserAuthDto.LoginRequest`  → {@link LoginRequest}
 * - `UserAuthDto.LoginResponse` → {@link LoginResponse}
 * - `TokenDto.IssueResponse`    → `TokenInfo` (`@/shared/auth/tokenStore`)
 */
import type { TokenInfo } from '@/shared/auth/tokenStore';
import { defineCodes, type CodeOf } from '@/shared/utils/code';

/** 성별 코드 (nova-api `GenderCode`) */
export const GenderCode = defineCodes({
  MALE: { code: 'M', labelKey: 'code.gender.M' },
  FEMALE: { code: 'F', labelKey: 'code.gender.F' },
  OTHER: { code: 'O', labelKey: 'code.gender.O' },
});
export type Gender = CodeOf<typeof GenderCode>;

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  email: string;
  name: string;
  gender: Gender | null;
  tokenInfo: TokenInfo;
}

/** 로그인한 사용자 정보 (화면 표시용. 토큰은 넣지 않는다) */
export interface AuthUser {
  email: string;
  name: string;
  gender: Gender | null;
}
