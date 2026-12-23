/**
 * 내 정보 API (nova-api auth 서비스 `MemberProfileController`, 토큰 필요)
 *
 * | 이름 | 메서드·주소 | 응답 |
 * |---|---|---|
 * | getMe | `GET /api/auth/v1/members/me` | `MyInfo` |
 * | update | `PUT /api/auth/v1/members/me/profile` | `MyInfo` (바뀐 내 정보) |
 *
 * 프로필 수정은 **전체 교체**다. 보내지 않은 선택 항목(학교 등)은 지워진다.
 */
import type { ProfileRequest } from '@/features/signup';
import { http } from '@/shared/api/http';
import type { MyInfo } from '../model/types';

export const PROFILE_API = {
  ME: '/api/auth/v1/members/me',
  PROFILE: '/api/auth/v1/members/me/profile',
} as const;

export const profileApi = {
  /** 내 정보 보기 */
  getMe: () => http.get<MyInfo>(PROFILE_API.ME),
  /** 프로필 수정 (전체 교체) */
  update: (request: ProfileRequest) =>
    http.put<MyInfo, ProfileRequest>(PROFILE_API.PROFILE, request),
};
