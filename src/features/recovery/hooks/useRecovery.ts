/**
 * 이메일 찾기·비밀번호 찾기 요청 훅
 *
 * 입력 오류(violations)는 폼이 직접 칸에 붙이므로 공통 오류 처리기를 건너뛴다.
 *
 * @example
 * const findEmail = useFindEmail();
 * const { maskedEmail } = await findEmail.mutateAsync(values);
 */
import { useMutation } from '@tanstack/react-query';
import { recoveryApi } from '../api/recoveryApi';
import {
  toFindEmailRequest,
  type FindEmailFormValues,
  type ResetPasswordFormValues,
} from '../model/schema';

/** 이메일 찾기 */
export function useFindEmail() {
  return useMutation({
    mutationFn: (values: FindEmailFormValues) => recoveryApi.findEmail(toFindEmailRequest(values)),
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 비밀번호 재설정 메일 요청 */
export function useRequestPasswordReset() {
  return useMutation({
    mutationFn: (values: ResetPasswordFormValues) =>
      recoveryApi.requestPasswordReset({ email: values.email.trim() }),
    meta: { skipGlobalErrorHandler: true },
  });
}
