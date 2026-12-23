/**
 * 프로필 사진 규칙 (nova-api `ProfileImageController`, `docs/api-client-guide.md` "프로필 사진")
 *
 * - 3~5장을 한 번에 보내 **전체 교체**한다. 보낸 순서가 노출 순서이고 첫 장이 대표 사진이다.
 * - JPEG·PNG만, 장당 10MB까지. 서버가 긴 변 1280px JPEG로 줄이고 위치 정보 같은 메타데이터를 지운다.
 */
import type { YesNo } from '@/shared/api/codes';

export const PROFILE_IMAGE_RULE = {
  min: 3,
  max: 5,
  /** 장당 최대 크기 (10MB) */
  maxBytes: 10 * 1024 * 1024,
  types: ['image/jpeg', 'image/png'],
} as const;

/** 서버가 주는 내 사진 한 장 (`ProfileImageDto`) */
export interface ProfileImage {
  imageId: number;
  sortOrder: number;
  /** 대표 사진이면 `Y` (첫 장) */
  isMain: YesNo;
  /** 사진 주소. 볼 때도 로그인 토큰이 필요하다 (`<img src>` 에 바로 넣을 수 없음) */
  url: string;
}

/** 사진 검사 결과: 번역 키 (auth 네임스페이스 `photo.error.*`) 또는 null */
export type ProfileImageError = 'count' | 'type' | 'size';

/**
 * 고른 사진들이 규칙에 맞는지 검사한다. 맞으면 null.
 *
 * @example
 * validateProfileImages([jpg1, jpg2]); // 'count' (3장 이상 필요)
 * validateProfileImages([gif, jpg, jpg]); // 'type'
 */
export function validateProfileImages(files: readonly File[]): ProfileImageError | null {
  const types: readonly string[] = PROFILE_IMAGE_RULE.types;
  if (files.some((file) => !types.includes(file.type))) return 'type';
  if (files.some((file) => file.size > PROFILE_IMAGE_RULE.maxBytes)) return 'size';
  if (files.length < PROFILE_IMAGE_RULE.min || files.length > PROFILE_IMAGE_RULE.max) {
    return 'count';
  }
  return null;
}

/**
 * 목록에서 한 장을 맨 앞(대표 사진)으로 옮긴다. 나머지 순서는 그대로 둔다.
 *
 * @example moveToFront(['a', 'b', 'c'], 2) // ['c', 'a', 'b']
 */
export function moveToFront<T>(items: readonly T[], index: number): T[] {
  const item = items[index];
  if (item === undefined || index === 0) return [...items];
  return [item, ...items.slice(0, index), ...items.slice(index + 1)];
}
