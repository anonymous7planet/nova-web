/**
 * 내 정보 타입 (nova-api `MemberProfileDto.MyInfoResponse`, `AccountDto`)
 */
import type { ProfileRequest } from '@/features/signup';
import type { YesNo } from '@/shared/api/codes';

/** 약관 동의 상태 (`AccountDto.AgreementsResponse`) */
export interface Agreements {
  isTermsAgreed: YesNo;
  isPrivacyAgreed: YesNo;
  isLocationAgreed: YesNo;
  isMarketingAgreed: YesNo;
}

/** 계정 정보 (`AccountDto.AccountResponse`). 이메일·이름·휴대폰은 바꿀 수 없다 */
export interface AccountInfo {
  userUuid: string;
  email: string;
  name: string;
  /** 숫자만 (`01012345678`) */
  phoneNumber: string;
  city: string;
  district: string;
  /** 가입 경로 (예: `LOCAL`) */
  loginProvider: string;
  agreements: Agreements;
}

/**
 * 내 정보 (`GET /api/auth/v1/members/me`).
 * 프로필 항목은 수정 요청(`ProfileRequest`)과 같고, 사는 곳은 `account` 안에 있다.
 */
export interface MyInfo extends Omit<ProfileRequest, 'city' | 'district'> {
  account: AccountInfo;
  /** `YYYY-MM-DD` */
  birthDate: string;
  gender: string;
}
