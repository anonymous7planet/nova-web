/**
 * 이메일 찾기·비밀번호 찾기 폼 규칙
 */
import { z } from 'zod';
import { rules } from '@/shared/utils/validation';
import type { FindEmailRequest } from './types';

/** 이메일 찾기: 이름 + 휴대폰 번호 */
export const findEmailSchema = z.object({
  name: rules.required(),
  phoneNumber: rules.mobilePhone(),
});
export type FindEmailFormValues = z.infer<typeof findEmailSchema>;

/** 비밀번호 찾기: 가입한 이메일 */
export const resetPasswordSchema = z.object({
  email: rules.email(),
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
