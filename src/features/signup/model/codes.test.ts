import { KoreaCityCode } from './codes';

// 서버 주소 값과 같아야 한다 (서버는 시/도를 글자로 받는다)
describe('회원가입 코드 값 (nova-api 와 같음)', () => {
  it('시/도 17개, 값은 한국어 정식 이름', () => {
    expect(KoreaCityCode.codes).toHaveLength(17);
    expect(KoreaCityCode.SEOUL.code).toBe('서울특별시');
  });
});
