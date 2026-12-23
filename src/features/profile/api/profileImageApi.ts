/**
 * 프로필 사진 API (nova-api `ProfileImageController`)
 *
 * | 이름 | 메서드·주소 | 인증 |
 * |---|---|---|
 * | replace | PUT /api/auth/v1/members/me/profile-images (multipart `files`) | 필요 |
 * | list | GET /api/auth/v1/members/me/profile-images | 필요 |
 *
 * 오류: 개수가 맞지 않으면 `AUTH-400-08`, 사진이 아니거나 깨졌으면 `AUTH-400-09`, 너무 크면 `COMMON-413-00`.
 * 하나라도 잘못되면 아무것도 바뀌지 않는다.
 *
 * @example
 * await profileImageApi.replace([main, second, third]); // 첫 장이 대표
 */
import { http } from '@/shared/api/http';
import type { ProfileImage } from '../model/profileImage';

export const PROFILE_IMAGE_API = {
  MINE: '/api/auth/v1/members/me/profile-images',
} as const;

export const profileImageApi = {
  /** 사진 전체 교체. 보낸 순서가 노출 순서, 첫 장이 대표 */
  replace: (files: readonly File[]) => {
    const form = new FormData();
    files.forEach((file) => form.append('files', file));
    return http.put<ProfileImage[]>(PROFILE_IMAGE_API.MINE, form);
  },
  /** 내 사진 목록 (노출 순서대로) */
  list: () => http.get<ProfileImage[]>(PROFILE_IMAGE_API.MINE),
  /**
   * 사진 파일 받기. 목록의 `url` 로 부른다.
   * 보기에도 로그인 토큰이 필요해서 `<img src>` 대신 이걸로 받아 `URL.createObjectURL` 로 보여 준다.
   */
  view: async (url: string) => (await http.download(url)).blob,
};
