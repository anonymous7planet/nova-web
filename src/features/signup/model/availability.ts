/**
 * 가입 가능 여부 계산 (nova-api 가입 인원 제한)
 *
 * - 오늘 자리(`dailyAvailable`)가 없으면 → 오늘은 아무도 가입할 수 없다 (`'daily'`)
 * - 모든 성별의 정원이 찼으면 → 가입 마감 (`'quota'`)
 * - 일부 성별만 찼으면 → 그 성별만 고를 수 없다 (`isGenderAvailable`)
 *
 * @example
 * signupClosedReason(availability);        // 'daily' | 'quota' | null
 * isGenderAvailable(availability, 'F');    // false 면 여성 선택지를 막는다
 */
import type { Gender } from '@/features/auth';
import type { SignupAvailability } from './types';

/** 가입을 받을 수 없는 이유. null 이면 가입 가능 */
export type SignupClosedReason = 'daily' | 'quota' | null;

/** 성별 코드 → 응답 항목 */
const GENDER_FIELD = {
  M: 'maleAvailable',
  F: 'femaleAvailable',
  O: 'otherAvailable',
} as const satisfies Record<Gender, keyof SignupAvailability>;

/** 이 성별이 지금 가입할 수 있는지 (정보가 없으면 막지 않는다. 가입할 때 서버가 다시 검사) */
export function isGenderAvailable(
  availability: SignupAvailability | undefined,
  gender: string,
): boolean {
  const field = (GENDER_FIELD as Record<string, keyof SignupAvailability | undefined>)[gender];
  if (!availability || !field) return true;
  return availability[field];
}

/** 가입을 받을 수 없는 이유 (가입 가능이면 null) */
export function signupClosedReason(
  availability: SignupAvailability | undefined,
): SignupClosedReason {
  if (!availability) return null;
  if (!availability.dailyAvailable) return 'daily';
  const anyGender = Object.values(GENDER_FIELD).some((field) => availability[field]);
  return anyGender ? null : 'quota';
}
