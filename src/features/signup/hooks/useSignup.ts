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
import { useMutation, useQuery } from '@tanstack/react-query';
import { signupApi } from '../api/signupApi';
import { toSignupRequest, type SignupFormValues } from '../model/schema';

export function useSignup() {
  return useMutation({
    mutationFn: (values: SignupFormValues) => signupApi.signup(toSignupRequest(values)),
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 가입 인증번호 받기 (처음·다시 받기). 오류는 화면이 칸 아래에 보여 준다 */
export function useRequestSignupEmailCode() {
  return useMutation({
    mutationFn: (email: string) => signupApi.requestEmailCode({ email }),
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 가입 인증번호 확인 → 확인증(emailVerificationToken) */
export function useVerifySignupEmail() {
  return useMutation({
    mutationFn: ({ email, code }: { email: string; code: string }) =>
      signupApi.verifyEmailCode({ email, code }),
    meta: { skipGlobalErrorHandler: true },
  });
}

export const signupKeys = {
  availability: ['signup', 'availability'] as const,
};

/**
 * 가입 가능 여부 조회. 가입 화면을 열 때마다 새로 받는다 (자리는 금방 바뀜).
 * 마감 오류(AUTH-409-05·06)를 받으면 `queryClient.invalidateQueries({ queryKey: signupKeys.availability })` 로 다시 받는다.
 */
export function useSignupAvailability() {
  return useQuery({
    queryKey: signupKeys.availability,
    queryFn: signupApi.getAvailability,
    staleTime: 0,
    refetchOnMount: 'always',
    // 받지 못하면 다시 시도하지 않고 바로 가입을 진행한다 (가입할 때 서버가 다시 검사). 오류창도 띄우지 않는다
    retry: false,
    meta: { skipGlobalErrorHandler: true },
  });
}
