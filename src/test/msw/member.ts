/**
 * 테스트용 내 정보·사진 데이터 (nova-api `MyInfoResponse`, `ImageResponse` 형식)
 */
import type { ProfileImage } from '@/features/photo';
import type { MyInfo } from '@/features/profile';

export function myInfo(overrides: Partial<MyInfo> = {}): MyInfo {
  return {
    account: {
      userUuid: 'user-uuid-1',
      email: 'hong@nova.com',
      name: '홍길동',
      phoneNumber: '01012345678',
      city: '서울특별시',
      district: '강남구',
      loginProvider: 'LOCAL',
      agreements: {
        isTermsAgreed: 'Y',
        isPrivacyAgreed: 'Y',
        isLocationAgreed: 'Y',
        isMarketingAgreed: 'N',
      },
    },
    nickname: '길동이',
    birthDate: '1990-01-01',
    gender: 'M',
    height: 175.5,
    mbti: 'ISTJ',
    bloodType: 'A+',
    educationLevel: 'UNIVERSITY',
    elementarySchool: null,
    middleSchool: null,
    highSchool: '노바고등학교',
    university: '노바대학교',
    major: '컴퓨터공학',
    jobCategory: 'OFFICE',
    jobDetail: '개발자',
    religion: 'NONE',
    isSmoker: 'N',
    smokingAmount: 0,
    smokeType: null,
    isDrinker: 'Y',
    drinkingAmount: 1.5,
    drinkingType: '맥주',
    bodyType: 'NORMAL',
    incomeRange: 'PRIVATE',
    maritalStatus: 'SINGLE',
    hasChildren: 'N',
    marriagePlan: 'WITHIN_1Y',
    siblingOrder: 'FIRST',
    hobbies: ['TRAVEL', 'MOVIE'],
    introductions: [{ title: '안녕하세요', content: '여행을 좋아합니다.' }],
    ...overrides,
  };
}

export const PROFILE_IMAGES: ProfileImage[] = [1, 2, 3].map((n) => ({
  imageId: n,
  sortOrder: n,
  isMain: n === 1 ? 'Y' : 'N',
  url: `/api/auth/v1/members/user-uuid-1/profile-images/photo-${n}.jpg`,
}));
