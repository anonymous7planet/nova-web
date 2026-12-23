/**
 * 이메일 찾기·비밀번호 찾기 요청 훅
 *
 * 오류는 폼이 직접 처리한다 (`skipGlobalErrorHandler`): 칸 아래에 보여 줄 오류가 많기 때문.
 *
 * @example
 * const requestCode = useRequestResetCode();
 * await requestCode.mutateAsync({ email: 'hong@nova.com' });
 *
 * const reset = useResetPassword();
 * await reset.mutateAsync({ email, values });
 */
import { useMutation } from '@tanstack/react-query';
import { recoveryApi } from '../api/recoveryApi';
import {
  toFindEmailRequest,
  toPasswordResetRequest,
  type FindEmailFormValues,
  type ResetCodeRequestFormValues,
  type ResetPasswordFormValues,
} from '../model/schema';

/** 이메일 찾기 */
export function useFindEmail() {
  return useMutation({
    mutationFn: (values: FindEmailFormValues) => recoveryApi.findEmail(toFindEmailRequest(values)),
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 비밀번호 찾기 인증번호 받기 (처음·다시 받기 모두) */
export function useRequestResetCode() {
  return useMutation({
    mutationFn: (values: ResetCodeRequestFormValues) =>
      recoveryApi.requestResetCode({ email: values.email.trim() }),
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 인증번호 확인 후 새 비밀번호 저장 */
export function useResetPassword() {
  return useMutation({
    mutationFn: ({ email, values }: { email: string; values: ResetPasswordFormValues }) =>
      recoveryApi.resetPassword(toPasswordResetRequest(email, values)),
    meta: { skipGlobalErrorHandler: true },
  });
}
