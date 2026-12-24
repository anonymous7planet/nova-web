/**
 * 회원가입 기능 (공개 API: 밖에서는 이 파일에서만 import 한다)
 */
export { SIGNUP_API, SIGNUP_ERROR, signupApi } from './api/signupApi';
export {
  IdentityVerificationError,
  verifyIdentity,
  type IdentityVerificationResult,
} from './api/identityVerification';
export { ProfileFields } from './components/ProfileFields';
export { SignupForm, type SignupFormProps } from './components/SignupForm';
export {
  signupKeys,
  useRequestSignupEmailCode,
  useSignup,
  useSignupAvailability,
  useVerifySignupEmail,
} from './hooks/useSignup';
export {
  isGenderAvailable,
  signupClosedReason,
  type SignupClosedReason,
} from './model/availability';
export * from './model/codes';
export {
  profileSchema,
  profileShape,
  SIGNUP_STEPS,
  signupSchema,
  toProfileRequest,
  toSignupField,
  toSignupRequest,
  type ProfileFormValues,
  type SignupFormValues,
} from './model/schema';
export type {
  Introduction,
  ProfileRequest,
  SignupAvailability,
  SignupEmailCodeRequest,
  SignupEmailVerifyRequest,
  SignupEmailVerifyResponse,
  SignupRequest,
} from './model/types';
