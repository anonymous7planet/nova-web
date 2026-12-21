/**
 * 회원가입 요청 훅 (TanStack Query `useMutation`)
 *
 * 폼 값을 서버 요청으로 바꿔 보낸다. 입력 오류(violations)는 화면이 입력칸에 연결하므로
 * 공통 오류 처리기를 건너뛴다. 나머지 오류는 화면에서 `handleApiError` 로 넘긴다.
 *
 * @example
 * const signup = useSignup();
 * signup.mutate(values, { onSuccess: () => setDone(true) });
 */
import { useMutation } from '@tanstack/react-query';
import { signupApi } from '../api/signupApi';
import { toSignupRequest, type SignupFormValues } from '../model/schema';

export function useSignup() {
  return useMutation({
    mutationFn: (values: SignupFormValues) => signupApi.signup(toSignupRequest(values)),
    meta: { skipGlobalErrorHandler: true },
  });
}
