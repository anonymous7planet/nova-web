/**
 * 회원가입 API (nova-api `MemberSignupController`)
 *
 * - 가입은 로그인 전이므로 토큰을 붙이지 않는다 (`skipAuth`).
 * - 가입하면 바로 정상 회원이 되고, 응답은 **로그인 응답과 같다**(이메일·이름·성별·토큰). 그대로 로그인 처리한다.
 * - 닉네임이 이미 있으면 `AUTH-409-03`.
 * - 이메일·CI 가 이미 있으면 `AUTH-409-01`, 휴대폰 번호가 있으면 `AUTH-409-02` (경고창).
 *
 * @example
 * const { tokenInfo, ...user } = await signupApi.signup(toSignupRequest(values));
 */
import type { LoginResponse } from '@/features/auth';
import { http } from '@/shared/api/http';
import type { SignupRequest } from '../model/types';

export const SIGNUP_API = {
  SIGNUP: '/api/auth/v1/signup',
} as const;

export const signupApi = {
  signup: (request: SignupRequest) =>
    http.post<LoginResponse, SignupRequest>(SIGNUP_API.SIGNUP, request, { skipAuth: true }),
};
