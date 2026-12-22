import { createProfileEditDefaults, profileEditSchema, toUpdateProfileRequest } from './schema';

const valid = { name: '홍길동', phoneNumber: '', city: '', district: '' };

function errorPaths(values: typeof valid) {
  const result = profileEditSchema.safeParse(values);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
}

describe('profileEditSchema', () => {
  it('이름만 있어도 통과한다 (나머지는 비우면 바꾸지 않음)', () => {
    expect(errorPaths(valid)).toEqual([]);
  });

  it('이름은 필수다', () => {
    expect(errorPaths({ ...valid, name: ' ' })).toContain('name');
  });

  it('휴대폰은 비우거나 올바른 형식이어야 한다', () => {
    expect(errorPaths({ ...valid, phoneNumber: '010-1234-5678' })).toEqual([]);
    expect(errorPaths({ ...valid, phoneNumber: '02-123-4567' })).toContain('phoneNumber');
  });

  it('시/도를 고르면 구/군도 입력해야 한다', () => {
    expect(errorPaths({ ...valid, city: '서울특별시' })).toEqual(['district']);
    expect(errorPaths({ ...valid, city: '서울특별시', district: '강남구' })).toEqual([]);
  });

  it('구/군만 입력하면 시/도 오류', () => {
    expect(errorPaths({ ...valid, district: '강남구' })).toEqual(['city']);
  });

  it('목록에 없는 시/도는 오류', () => {
    expect(errorPaths({ ...valid, city: '없는도', district: '구' })).toContain('city');
  });
});

describe('createProfileEditDefaults', () => {
  it('이름만 채우고 나머지는 비운다', () => {
    expect(createProfileEditDefaults('홍길동')).toEqual(valid);
  });
});

describe('toUpdateProfileRequest', () => {
  it('빈 칸은 null, 휴대폰은 숫자만 보낸다', () => {
    expect(
      toUpdateProfileRequest({
        name: ' 홍길동 ',
        phoneNumber: '010-1234-5678',
        city: '',
        district: ' ',
      }),
    ).toEqual({ name: '홍길동', phoneNumber: '01012345678', city: null, district: null });
  });

  it('주소를 입력하면 그대로 보낸다', () => {
    expect(
      toUpdateProfileRequest({ ...valid, city: '서울특별시', district: '강남구' }),
    ).toMatchObject({ phoneNumber: null, city: '서울특별시', district: '강남구' });
  });
});
