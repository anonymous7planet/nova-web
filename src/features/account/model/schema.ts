/**
 * 비밀번호 변경·탈퇴 폼 검사 규칙
 *
 * 새 비밀번호 규칙은 회원가입과 같다 (`rules.password`, nova-core `PASSWORD_REGEX`).
 */
import { z } from 'zod';
import { rules } from '@/shared/utils/validation';

/** 탈퇴 사유 최대 글자 수 (서버 `@Size(max = 200)`) */
export const WITHDRAW_REASON_MAX = 200;

export const passwordChangeSchema = z
  .object({
    currentPassword: rules.required(),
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
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    path: ['newPassword'],
    message: 'account.password.sameAsCurrent',
    when: ({ value }) => {
      const v = value as { currentPassword?: unknown; newPassword?: unknown };
      return typeof v.currentPassword === 'string' && v.currentPassword !== '' && !!v.newPassword;
    },
  });

export type PasswordChangeFormValues = z.infer<typeof passwordChangeSchema>;

export const withdrawSchema = z.object({
  password: rules.required(),
  reason: z.string().trim().max(WITHDRAW_REASON_MAX, 'validation.tooLong'),
});

export type WithdrawFormValues = z.infer<typeof withdrawSchema>;
