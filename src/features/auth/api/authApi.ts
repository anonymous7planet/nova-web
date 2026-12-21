/**
 * 인증 API (nova-api auth 서비스, 게이트웨이 경로 `/api/auth/v1/...`)
 *
 * | 함수 | API | 인증 |
 * |---|---|---|
 * | login | POST /api/auth/v1/login | 불필요 (`X-Device-Id` 필수 → 공통 헤더가 자동으로 붙인다) |
 * | logout | POST /api/auth/v1/logout | 불필요 (refresh token 으로 본인 확인) |
 * | logoutAll | POST /api/auth/v1/logout/all | 필요 |
 *
 * 토큰 재발급은 `@/shared/auth/tokenRefresher` 가 자동으로 처리한다.
 */
import { http } from '@/shared/api/http';
import type { LoginRequest, LoginResponse } from '../model/types';

export const AUTH_API = {
  LOGIN: '/api/auth/v1/login',
  LOGOUT: '/api/auth/v1/logout',
  LOGOUT_ALL: '/api/auth/v1/logout/all',
} as const;

export const authApi = {
  login: (request: LoginRequest) =>
    http.post<LoginResponse, LoginRequest>(AUTH_API.LOGIN, request, { skipAuth: true }),

  logout: (refreshToken: string) =>
    http.post<void>(AUTH_API.LOGOUT, { refreshToken }, { skipAuth: true }),

  logoutAll: () => http.post<void>(AUTH_API.LOGOUT_ALL),
};
