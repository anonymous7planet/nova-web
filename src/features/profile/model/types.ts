/**
 * 내 정보 변경 요청·응답 타입
 *
 * ⚠️ nova-api에 아직 이 API가 없다. 서버 DTO가 정해지면 이름·형식을 1:1로 맞춘다.
 * (`docs/api-integration.md` 7장)
 */

/** 내 정보 변경 요청. null 인 항목은 바꾸지 않는다 */
export interface UpdateProfileRequest {
  name: string;
  /** 숫자만 (예: 01012345678) */
  phoneNumber: string | null;
  /** 시/도 (예: 서울특별시) */
  city: string | null;
  /** 구/군 (예: 강남구) */
  district: string | null;
}

/** 내 정보 변경 응답: 바뀐 뒤 화면에 보여 줄 값 */
export interface UpdateProfileResponse {
  name: string;
}
