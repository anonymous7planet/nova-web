/**
 * 회원가입 API (nova-api `MemberSignupController`)
 *
 * - 가입은 로그인 전이므로 토큰을 붙이지 않는다 (`skipAuth`).
 * - 가입 직후 계정 상태는 `PENDING`(승인 대기)이라 바로 로그인할 수 없다.
 * - 이메일·CI 가 이미 있으면 `AUTH-409-01`, 휴대폰 번호가 있으면 `AUTH-409-02` (경고창).
 *
 * @example
 * await signupApi.signup(toSignupRequest(values));
 */
import { http } from '@/shared/api/http';
import type { SignupRequest } from '../model/types';

export const SIGNUP_API = {
  SIGNUP: '/api/auth/v1/signup',
} as const;

export const signupApi = {
  signup: (request: SignupRequest) =>
    http.post<null, SignupRequest>(SIGNUP_API.SIGNUP, request, { skipAuth: true }),
};
