/**
 * 회원가입 요청 타입
 *
 * nova-api `MemberSignupDto.SignupRequest` 와 1:1 로 맞춘다. (필드 이름·필수 여부·코드 값)
 * 서버 DTO 가 바뀌면 이 파일과 `schema.ts` 를 함께 고친다.
 */
import type { Gender } from '@/features/auth';
import type { YesNo } from '@/shared/api/codes';
import type { BloodType, EducationLevel, JobCategory, Mbti, Religion } from './codes';

export interface SignupRequest {
  // 계정·연락처
  email: string;
  password: string;
  passwordConfirm: string;
  name: string;
  /** 숫자만 (예: 01012345678). 서버 규칙에 하이픈이 없다 */
  phoneNumber: string;
  /** 본인인증 CI 값 */
  ci: string;
  /** 시/도 (예: 서울특별시) */
  city: string;
  /** 구/군 (예: 강남구) */
  district: string;

  // 프로필
  /** YYYY-MM-DD */
  birthDate: string;
  gender: Gender;
  mbti: Mbti;
  bloodType: BloodType;
  /** cm (예: 175.5) */
  height: number;
  educationLevel: EducationLevel;
  elementarySchool: string;
  middleSchool: string;
  highSchool: string;
  university: string | null;
  major: string | null;
  jobCategory: JobCategory;
  jobDetail: string;
  religion: Religion;
  isSmoker: YesNo;
  smokingAmount: number | null;
  smokeType: string | null;
  isDrinker: YesNo;
  drinkingAmount: number | null;
  drinkingType: string | null;

  // 약관 동의
  isTermsAgreed: YesNo;
  isPrivacyAgreed: YesNo;
  isLocationAgreed: YesNo;
  isMarketingAgreed: YesNo;
}
