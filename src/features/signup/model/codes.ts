/**
 * 회원가입에 쓰는 앱 고정 코드 목록
 *
 * 체형·MBTI·혈액형·학력·직업·종교 등은 서버 코드 API(`useEnumCodes`)로 받는다.
 * 여기에는 서버가 코드 API 로 주지 않는 것(시/도)만 둔다.
 *
 * - 코드 값(`code`)은 서버와 주고받는 값이라 바꾸면 안 된다.
 * - 화면 문구는 번역 키(`labelKey`)로 보여 준다 (`common.json` 의 `code.*`).
 *
 * @example
 * KoreaCityCode.options(t)   // [{ value: '서울특별시', label: '서울특별시' }, ...]
 */
import { defineCodes, type CodeOf } from '@/shared/utils/code';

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
