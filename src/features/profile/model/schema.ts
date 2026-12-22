/**
 * 내 정보 변경 폼 규칙
 *
 * nova-api에 "내 정보 조회" API가 없어 이름 말고는 지금 값을 모른다.
 * 그래서 이름만 필수이고, 나머지는 **비워 두면 바꾸지 않는다**(서버에 null로 보낸다).
 *
 * | 칸 | 규칙 |
 * |---|---|
 * | 이름 | 필수 |
 * | 휴대폰 | 비우거나, 휴대폰 번호 형식 |
 * | 시/도·구/군 | 둘 다 비우거나, 둘 다 입력 (주소는 함께 바꾼다) |
 */
import { z } from 'zod';
import { KoreaCityCode } from '@/features/signup';
import { MOBILE_PHONE_REGEX, rules } from '@/shared/utils/validation';
import type { UpdateProfileRequest } from './types';

export const profileEditSchema = z
  .object({
    name: rules.required(),
    phoneNumber: z
      .string()
      .trim()
      .refine((value) => value === '' || MOBILE_PHONE_REGEX.test(value), 'validation.mobilePhone'),
    city: z
      .string()
      // 반환 타입을 boolean 으로 적어 둔다 (안 적으면 TS 가 타입 가드로 추론해 폼 값 타입이 좁아진다)
      .refine(
        (value): boolean => value === '' || KoreaCityCode.isValid(value),
        'validation.select',
      ),
    district: z.string().trim(),
  })
  // 시/도를 골랐으면 구/군도 입력해야 한다
  .refine((values) => values.city === '' || values.district !== '', {
    path: ['district'],
    message: 'validation.required',
  })
  // 구/군만 입력하고 시/도를 비우면 안 된다
  .refine((values) => values.district === '' || values.city !== '', {
    path: ['city'],
    message: 'validation.select',
  });

export type ProfileEditFormValues = z.infer<typeof profileEditSchema>;

/** 폼 처음 값. 이름은 로그인 정보에서 채운다 */
export function createProfileEditDefaults(name = ''): ProfileEditFormValues {
  return { name, phoneNumber: '', city: '', district: '' };
}

/** 빈 문자열이면 null(바꾸지 않음) */
function orNull(value: string): string | null {
  return value.trim() === '' ? null : value.trim();
}

/**
 * 폼 값 → 서버 요청. 빈 칸은 null(바꾸지 않음), 휴대폰은 숫자만 보낸다
 *
 * @example
 * toUpdateProfileRequest({ name: '홍길동', phoneNumber: '010-1234-5678', city: '', district: '' });
 * // { name: '홍길동', phoneNumber: '01012345678', city: null, district: null }
 */
export function toUpdateProfileRequest(values: ProfileEditFormValues): UpdateProfileRequest {
  return {
    name: values.name.trim(),
    phoneNumber: values.phoneNumber ? values.phoneNumber.replaceAll(/\D/g, '') : null,
    city: orNull(values.city),
    district: orNull(values.district),
  };
}
