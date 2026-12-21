import {
  BloodTypeCode,
  EducationLevelCode,
  JobCategoryCode,
  KoreaCityCode,
  MbtiCode,
  ReligionCode,
} from './codes';

// nova-api nova-sample 의 constant 와 코드 값이 같아야 한다 (다르면 가입이 400 으로 실패)
describe('회원가입 코드 값 (nova-api 와 같음)', () => {
  it('MBTI 16개 + 모름', () => {
    expect(MbtiCode.codes).toHaveLength(17);
    expect(MbtiCode.isValid('NONE')).toBe(true);
  });

  it('혈액형은 + / - 가 붙은 코드', () => {
    expect(BloodTypeCode.codes).toEqual(['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']);
  });

  it('학력', () => {
    expect(EducationLevelCode.codes).toEqual([
      'ELEMENTARY',
      'MIDDLE',
      'HIGH',
      'COLLEGE',
      'UNIVERSITY',
      'MASTER',
      'DOCTOR',
      'ETC',
    ]);
  });

  it('직업군·종교', () => {
    expect(JobCategoryCode.codes).toEqual([
      'OFFICE',
      'PROFESSIONAL',
      'PUBLIC',
      'BUSINESS',
      'FREELANCER',
      'STUDENT',
      'ETC',
    ]);
    expect(ReligionCode.codes).toEqual(['NONE', 'CHRISTIAN', 'BUDDHIST', 'CATHOLIC', 'ETC']);
  });

  it('시/도 17개, 값은 한국어 정식 이름', () => {
    expect(KoreaCityCode.codes).toHaveLength(17);
    expect(KoreaCityCode.SEOUL.code).toBe('서울특별시');
  });

  it('options 는 번역된 이름으로 만든다', () => {
    const t = (key: string) => `#${key}`;
    expect(BloodTypeCode.options(t)[0]).toEqual({ value: 'A+', label: '#code.bloodType.A_POS' });
  });
});
