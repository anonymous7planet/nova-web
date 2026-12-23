/**
 * 계정 관리 API (nova-api auth 서비스 `AccountController`, 토큰 필요)
 *
 * | 이름 | 메서드·주소 | 응답 |
 * |---|---|---|
 * | changePassword | `PUT /api/auth/v1/members/me/password` | 로그인 응답 (새 토큰). 다른 기기는 로그아웃 |
 * | updateAgreements | `PUT /api/auth/v1/members/me/agreements` | 약관 동의 상태 |
 * | withdraw | `POST /api/auth/v1/members/me/withdraw` | 없음. 모든 기기 로그아웃 |
 *
 * 비밀번호가 틀리면 `AUTH-400-06`, 새 비밀번호가 지금과 같으면 `AUTH-400-07`.
 */
import type { LoginResponse } from '@/features/auth';
import type { Agreements } from '@/features/profile';
import { http } from '@/shared/api/http';
import type {
  AgreementsUpdateRequest,
  PasswordChangeRequest,
  WithdrawRequest,
} from '../model/types';

export const ACCOUNT_API = {
  PASSWORD: '/api/auth/v1/members/me/password',
  AGREEMENTS: '/api/auth/v1/members/me/agreements',
  WITHDRAW: '/api/auth/v1/members/me/withdraw',
} as const;

/** 서버 오류 코드 */
export const ACCOUNT_ERROR = {
  /** 지금 비밀번호가 틀림 */
  CURRENT_PASSWORD_MISMATCH: 'AUTH-400-06',
  /** 새 비밀번호가 지금과 같음 */
  SAME_AS_OLD_PASSWORD: 'AUTH-400-07',
} as const;

export const accountApi = {
  changePassword: (request: PasswordChangeRequest) =>
    http.put<LoginResponse, PasswordChangeRequest>(ACCOUNT_API.PASSWORD, request),
  updateAgreements: (request: AgreementsUpdateRequest) =>
    http.put<Agreements, AgreementsUpdateRequest>(ACCOUNT_API.AGREEMENTS, request),
  withdraw: (request: WithdrawRequest) =>
    http.post<null, WithdrawRequest>(ACCOUNT_API.WITHDRAW, request),
};
