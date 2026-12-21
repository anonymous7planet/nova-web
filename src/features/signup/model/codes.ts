/**
 * 회원가입에 쓰는 코드 목록 (nova-api `nova-sample` 의 `constant` 패키지와 같은 코드 값)
 *
 * - 코드 값(`code`)은 서버와 주고받는 값이라 바꾸면 안 된다.
 * - 화면 문구는 번역 키(`labelKey`)로 보여 준다 (`common.json` 의 `code.*`).
 *
 * @example
 * MbtiCode.options(t)   // [{ value: 'ISTJ', label: 'ISTJ' }, ...]
 * BloodTypeCode.A_POS.code  // 'A+'
 */
import { defineCodes, type CodeOf } from '@/shared/utils/code';

/** MBTI (`MbtiCode`). 모르면 NONE */
export const MbtiCode = defineCodes({
  ISTJ: { code: 'ISTJ', labelKey: 'code.mbti.ISTJ' },
  ISFJ: { code: 'ISFJ', labelKey: 'code.mbti.ISFJ' },
  INFJ: { code: 'INFJ', labelKey: 'code.mbti.INFJ' },
  INTJ: { code: 'INTJ', labelKey: 'code.mbti.INTJ' },
  ISTP: { code: 'ISTP', labelKey: 'code.mbti.ISTP' },
  ISFP: { code: 'ISFP', labelKey: 'code.mbti.ISFP' },
  INFP: { code: 'INFP', labelKey: 'code.mbti.INFP' },
  INTP: { code: 'INTP', labelKey: 'code.mbti.INTP' },
  ESTP: { code: 'ESTP', labelKey: 'code.mbti.ESTP' },
  ESFP: { code: 'ESFP', labelKey: 'code.mbti.ESFP' },
  ENFP: { code: 'ENFP', labelKey: 'code.mbti.ENFP' },
  ENTP: { code: 'ENTP', labelKey: 'code.mbti.ENTP' },
  ESTJ: { code: 'ESTJ', labelKey: 'code.mbti.ESTJ' },
  ESFJ: { code: 'ESFJ', labelKey: 'code.mbti.ESFJ' },
  ENFJ: { code: 'ENFJ', labelKey: 'code.mbti.ENFJ' },
  ENTJ: { code: 'ENTJ', labelKey: 'code.mbti.ENTJ' },
  NONE: { code: 'NONE', labelKey: 'code.mbti.NONE' },
});
export type Mbti = CodeOf<typeof MbtiCode>;

/** 혈액형 (`BloodTypeCode`). 코드에 `+`·`-` 가 있어 번역 키는 이름(A_POS 등)을 쓴다 */
export const BloodTypeCode = defineCodes({
  A_POS: { code: 'A+', labelKey: 'code.bloodType.A_POS' },
  A_NEG: { code: 'A-', labelKey: 'code.bloodType.A_NEG' },
  B_POS: { code: 'B+', labelKey: 'code.bloodType.B_POS' },
  B_NEG: { code: 'B-', labelKey: 'code.bloodType.B_NEG' },
  O_POS: { code: 'O+', labelKey: 'code.bloodType.O_POS' },
  O_NEG: { code: 'O-', labelKey: 'code.bloodType.O_NEG' },
  AB_POS: { code: 'AB+', labelKey: 'code.bloodType.AB_POS' },
  AB_NEG: { code: 'AB-', labelKey: 'code.bloodType.AB_NEG' },
});
export type BloodType = CodeOf<typeof BloodTypeCode>;

/** 최종 학력 (`EducationLevelCode`) */
export const EducationLevelCode = defineCodes({
  ELEMENTARY_SCHOOL: { code: 'ELEMENTARY', labelKey: 'code.educationLevel.ELEMENTARY' },
  MIDDLE_SCHOOL: { code: 'MIDDLE', labelKey: 'code.educationLevel.MIDDLE' },
  HIGH_SCHOOL: { code: 'HIGH', labelKey: 'code.educationLevel.HIGH' },
  COLLEGE_2Y: { code: 'COLLEGE', labelKey: 'code.educationLevel.COLLEGE' },
  UNIVERSITY_4Y: { code: 'UNIVERSITY', labelKey: 'code.educationLevel.UNIVERSITY' },
  MASTER: { code: 'MASTER', labelKey: 'code.educationLevel.MASTER' },
  DOCTOR: { code: 'DOCTOR', labelKey: 'code.educationLevel.DOCTOR' },
  ETC: { code: 'ETC', labelKey: 'code.educationLevel.ETC' },
});
export type EducationLevel = CodeOf<typeof EducationLevelCode>;

/** 직업군 (`JobCategoryCode`) */
export const JobCategoryCode = defineCodes({
  OFFICE: { code: 'OFFICE', labelKey: 'code.jobCategory.OFFICE' },
  PROFESSIONAL: { code: 'PROFESSIONAL', labelKey: 'code.jobCategory.PROFESSIONAL' },
  PUBLIC: { code: 'PUBLIC', labelKey: 'code.jobCategory.PUBLIC' },
  BUSINESS: { code: 'BUSINESS', labelKey: 'code.jobCategory.BUSINESS' },
  FREELANCER: { code: 'FREELANCER', labelKey: 'code.jobCategory.FREELANCER' },
  STUDENT: { code: 'STUDENT', labelKey: 'code.jobCategory.STUDENT' },
  ETC: { code: 'ETC', labelKey: 'code.jobCategory.ETC' },
});
export type JobCategory = CodeOf<typeof JobCategoryCode>;

/** 종교 (`ReligionCode`) */
export const ReligionCode = defineCodes({
  NONE: { code: 'NONE', labelKey: 'code.religion.NONE' },
  CHRISTIAN: { code: 'CHRISTIAN', labelKey: 'code.religion.CHRISTIAN' },
  BUDDHIST: { code: 'BUDDHIST', labelKey: 'code.religion.BUDDHIST' },
  CATHOLIC: { code: 'CATHOLIC', labelKey: 'code.religion.CATHOLIC' },
  ETC: { code: 'ETC', labelKey: 'code.religion.ETC' },
});
export type Religion = CodeOf<typeof ReligionCode>;

/**
 * 거주 시/도 (17개 광역자치단체). 서버는 글자로 받으므로 코드 값은 한국어 정식 이름이다.
 * 화면에는 언어에 맞는 이름을 보여 준다.
 */
export const KoreaCityCode = defineCodes({
  SEOUL: { code: '서울특별시', labelKey: 'code.city.SEOUL' },
  BUSAN: { code: '부산광역시', labelKey: 'code.city.BUSAN' },
  DAEGU: { code: '대구광역시', labelKey: 'code.city.DAEGU' },
  INCHEON: { code: '인천광역시', labelKey: 'code.city.INCHEON' },
  GWANGJU: { code: '광주광역시', labelKey: 'code.city.GWANGJU' },
  DAEJEON: { code: '대전광역시', labelKey: 'code.city.DAEJEON' },
  ULSAN: { code: '울산광역시', labelKey: 'code.city.ULSAN' },
  SEJONG: { code: '세종특별자치시', labelKey: 'code.city.SEJONG' },
  GYEONGGI: { code: '경기도', labelKey: 'code.city.GYEONGGI' },
  GANGWON: { code: '강원특별자치도', labelKey: 'code.city.GANGWON' },
  CHUNGBUK: { code: '충청북도', labelKey: 'code.city.CHUNGBUK' },
  CHUNGNAM: { code: '충청남도', labelKey: 'code.city.CHUNGNAM' },
  JEONBUK: { code: '전북특별자치도', labelKey: 'code.city.JEONBUK' },
  JEONNAM: { code: '전라남도', labelKey: 'code.city.JEONNAM' },
  GYEONGBUK: { code: '경상북도', labelKey: 'code.city.GYEONGBUK' },
  GYEONGNAM: { code: '경상남도', labelKey: 'code.city.GYEONGNAM' },
  JEJU: { code: '제주특별자치도', labelKey: 'code.city.JEJU' },
});
export type KoreaCity = CodeOf<typeof KoreaCityCode>;
