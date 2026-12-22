/**
 * 내 정보 API
 *
 * ⚠️ **임시 주소**: nova-api에 아직 없는 API다. 지금은 테스트(MSW)에서만 동작한다.
 * 서버에 API가 생기면 아래 주소와 `model/types.ts` 만 맞추면 된다.
 *
 * | 이름 | 메서드·주소 | 인증 |
 * |---|---|---|
 * | updateMe | PUT /api/auth/v1/members/me | 필요 |
 *
 * PATCH 가 아니라 PUT 을 쓰는 이유: 게이트웨이 CORS 가 PATCH 를 허용하지 않는다.
 *
 * @example
 * await profileApi.updateMe({ name: '홍길동', phoneNumber: null, city: null, district: null });
 */
import { http } from '@/shared/api/http';
import type { UpdateProfileRequest, UpdateProfileResponse } from '../model/types';

export const PROFILE_API = {
  ME: '/api/auth/v1/members/me',
} as const;

export const profileApi = {
  updateMe: (request: UpdateProfileRequest) =>
    http.put<UpdateProfileResponse, UpdateProfileRequest>(PROFILE_API.ME, request),
};
