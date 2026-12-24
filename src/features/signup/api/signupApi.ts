/**
 * 회원가입 API (nova-api `MemberSignupController`)
 *
 * - 가입은 로그인 전이므로 토큰을 붙이지 않는다 (`skipAuth`).
 * - 가입하면 바로 정상 회원이 되고, 응답은 **로그인 응답과 같다**(이메일·이름·성별·토큰). 그대로 로그인 처리한다.
 * - 닉네임이 이미 있으면 `AUTH-409-03`.
 * - 이메일·CI 가 이미 있으면 `AUTH-409-01`, 휴대폰 번호가 있으면 `AUTH-409-02` (경고창).
 *
 * 가입 이메일 인증 (nova-api `SignupEmailController`, 로그인 없이 호출)
 * 0. `getAvailability`: 가입 화면을 열 때 자리가 있는지 확인 (가입할 때 서버가 다시 검사)
 * 1. `requestEmailCode`: 가입할 이메일로 숫자 6자리 인증번호 발송 (5분 유효, 60초 간격·하루 5번)
 * 2. `verifyEmailCode`: 번호가 맞으면 확인증(`emailVerificationToken`, 1시간 유효)을 준다
 * 3. 가입 요청에 확인증을 넣는다. 서버 설정(`email-verification-required`)을 켜면 없거나 만료됐을 때 `AUTH-400-10`
 *
 * @example
 * const { tokenInfo, ...user } = await signupApi.signup(toSignupRequest(values));
 */
import type { LoginResponse } from '@/features/auth';
import { http } from '@/shared/api/http';
import type {
  SignupEmailCodeRequest,
  SignupEmailVerifyRequest,
  SignupEmailVerifyResponse,
  SignupAvailability,
  SignupRequest,
} from '../model/types';

export const SIGNUP_API = {
  SIGNUP: '/api/auth/v1/signup',
  EMAIL_CODE: '/api/auth/v1/signup/email/code',
  EMAIL_VERIFY: '/api/auth/v1/signup/email/verify',
  AVAILABILITY: '/api/auth/v1/signup/availability',
} as const;

/** 서버 오류 코드 (가입 이메일 인증·가입 인원 제한) */
export const SIGNUP_ERROR = {
  /** 이미 가입한 이메일 */
  EMAIL_ALREADY_EXISTS: 'AUTH-409-01',
  /** 탈퇴 후 다시 가입할 수 없는 이메일 */
  REJOIN_NOT_ALLOWED: 'AUTH-403-01',
  /** 인증번호가 틀림 */
  CODE_INVALID: 'AUTH-400-04',
  /** 인증번호가 만료됐거나 5번 넘게 입력함 */
  CODE_EXPIRED: 'AUTH-400-05',
  /** 가입 요청의 확인증이 없거나 만료됐거나 다른 이메일의 것 → 처음부터 다시 인증 */
  EMAIL_NOT_VERIFIED: 'AUTH-400-10',
  /** 인증번호 요청이 너무 잦음 */
  TOO_MANY_REQUESTS: 'AUTH-429-01',
  /** 고른 성별의 가입 정원이 참 */
  QUOTA_FULL: 'AUTH-409-05',
  /** 오늘 가입할 수 있는 인원이 참 */
  DAILY_LIMIT_EXCEEDED: 'AUTH-409-06',
} as const;

export const signupApi = {
  /** 가입 가능 여부 (성별별 자리·오늘 자리). 인원수는 알려 주지 않는다 */
  getAvailability: () => http.get<SignupAvailability>(SIGNUP_API.AVAILABILITY, { skipAuth: true }),
  signup: (request: SignupRequest) =>
    http.post<LoginResponse, SignupRequest>(SIGNUP_API.SIGNUP, request, { skipAuth: true }),
  requestEmailCode: (request: SignupEmailCodeRequest) =>
    http.post<null, SignupEmailCodeRequest>(SIGNUP_API.EMAIL_CODE, request, { skipAuth: true }),
  verifyEmailCode: (request: SignupEmailVerifyRequest) =>
    http.post<SignupEmailVerifyResponse, SignupEmailVerifyRequest>(
      SIGNUP_API.EMAIL_VERIFY,
      request,
      { skipAuth: true },
    ),
};
