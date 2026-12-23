/**
 * 테스트용 서버 코드 (nova-api `library/nova-sample/.../constant/*Code.java` 값과 같게)
 *
 * `GET /api/system/v1/codes/enums/{이름}` 가짜 응답에 쓴다.
 */
import type { EnumCodeGroup } from '@/shared/api/enumCodes';

const group = (title: string, entries: [string, string][]): EnumCodeGroup => ({
  title,
  codes: entries.map(([code, desc]) => ({ name: code, code, desc })),
});

export const ENUM_CODES: Record<string, EnumCodeGroup> = {
  bodyType: group('체형', [
    ['SLIM', '마른'],
    ['SLENDER', '슬림'],
    ['NORMAL', '보통'],
    ['CHUBBY', '통통'],
    ['MUSCULAR', '근육'],
  ]),
  incomeRange: group('소득', [
    ['UNDER_30M', '3천만원 미만'],
    ['FROM_30M_TO_50M', '3천만~5천만원'],
    ['FROM_50M_TO_70M', '5천만~7천만원'],
    ['FROM_70M_TO_100M', '7천만~1억원'],
    ['OVER_100M', '1억원 이상'],
    ['PRIVATE', '비공개'],
  ]),
  maritalStatus: group('결혼 여부', [
    ['SINGLE', '미혼'],
    ['DIVORCED', '돌싱'],
  ]),
  marriagePlan: group('결혼 계획', [
    ['WITHIN_1Y', '1년 이내'],
    ['WITHIN_2Y', '1~2년'],
    ['WITHIN_3Y', '2~3년'],
    ['UNDECIDED', '미정'],
  ]),
  siblingOrder: group('형제 순서', [
    ['ONLY', '외동'],
    ['FIRST', '첫째'],
    ['SECOND', '둘째'],
    ['THIRD_OR_LATER', '셋째 이상'],
    ['YOUNGEST', '막내'],
  ]),
  hobby: group('관심사', [
    ['EXERCISE', '운동'],
    ['TRAVEL', '여행'],
    ['READING', '독서'],
    ['MOVIE', '영화'],
    ['MUSIC', '음악'],
    ['COOKING', '요리'],
    ['CAFE', '카페'],
    ['GAME', '게임'],
    ['PHOTO', '사진'],
    ['HIKING', '등산'],
    ['ART', '전시·미술'],
    ['PET', '반려동물'],
    ['DRIVE', '드라이브'],
    ['WINE', '와인'],
    ['VOLUNTEER', '봉사'],
  ]),
};
