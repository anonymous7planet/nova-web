/**
 * 이메일 찾기·비밀번호 찾기 폼 규칙
 */
import { z } from 'zod';
import { rules } from '@/shared/utils/validation';
import type { FindEmailRequest, PasswordResetRequest } from './types';

/** 이메일 찾기: 이름 + 휴대폰 번호 */
export const findEmailSchema = z.object({
  name: rules.required(),
  phoneNumber: rules.mobilePhone(),
});
export type FindEmailFormValues = z.infer<typeof findEmailSchema>;

/** 비밀번호 찾기: 가입한 이메일 */
export const resetCodeRequestSchema = z.object({
  email: rules.email(),
});
export type ResetCodeRequestFormValues = z.infer<typeof resetCodeRequestSchema>;

/** 인증번호 + 새 비밀번호 (서버 `PasswordResetDto.ResetRequest` 검사와 같음) */
export const resetPasswordSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(1, 'validation.required')
      .regex(/^\d{6}$/, 'validation.verificationCode'),
    newPassword: rules.password(),
    newPasswordConfirm: rules.required(),
  })
  .refine((values) => values.newPassword === values.newPasswordConfirm, {
    path: ['newPasswordConfirm'],
    message: 'account.password.mismatch',
    when: ({ value }) => {
      const v = value as { newPasswordConfirm?: unknown };
      return typeof v.newPasswordConfirm === 'string' && v.newPasswordConfirm !== '';
    },
  });
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

/**
 * 이메일 찾기 폼 값 → 서버 요청. 휴대폰은 숫자만 보낸다 (서버 규칙에 하이픈 없음)
 *
 * @example
 * toFindEmailRequest({ name: ' 홍길동 ', phoneNumber: '010-1234-5678' });
 * // { name: '홍길동', phoneNumber: '01012345678' }
 */
export function toFindEmailRequest(values: FindEmailFormValues): FindEmailRequest {
  return { name: values.name.trim(), phoneNumber: values.phoneNumber.replaceAll(/\D/g, '') };
}

/** 폼 값 → 새 비밀번호 저장 요청 */
export function toPasswordResetRequest(
  email: string,
  values: ResetPasswordFormValues,
): PasswordResetRequest {
  return {
    email: email.trim(),
    code: values.code.trim(),
    newPassword: values.newPassword,
    newPasswordConfirm: values.newPasswordConfirm,
  };
}
