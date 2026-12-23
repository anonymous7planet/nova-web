/**
 * 목록 화면 예제의 데이터 타입 (예: 게시글)
 *
 * 새 목록 화면을 만들 때 이 폴더(`features/examples`)를 복사해 이름과 필드만 바꾼다.
 */

/** 글 분류 */
export const EXAMPLE_CATEGORIES = ['NOTICE', 'EVENT', 'UPDATE'] as const;
export type ExampleCategory = (typeof EXAMPLE_CATEGORIES)[number];

/** 정렬 (Spring `Pageable` 의 `sort=필드,방향` 형식) */
export const EXAMPLE_SORTS = [
  'createdAt,desc',
  'createdAt,asc',
  'views,desc',
  'title,asc',
] as const;
export type ExampleSort = (typeof EXAMPLE_SORTS)[number];

/** 목록 한 줄 */
export interface ExamplePost {
  id: number;
  title: string;
  category: ExampleCategory;
  views: number;
  /** 서버 LocalDateTime 문자열 (예: 2026-12-01T09:30:00) */
  createdAt: string;
}

/** 목록 조회 조건 (주소 쿼리와 같은 이름) */
export interface ExamplePostQuery {
  /** 0부터 */
  page: number;
  size: number;
  /** 제목 검색어 (빈 값이면 전체) */
  keyword: string;
  /** 빈 값이면 전체 */
  category: string;
  sort: string;
}

/** 조회 조건 기본값 (주소에 아무것도 없을 때) */
export const EXAMPLE_POST_QUERY_DEFAULTS: ExamplePostQuery = {
  page: 0,
  size: 10,
  keyword: '',
  category: '',
  sort: 'createdAt,desc',
};

export const isExampleCategory = (value: string): value is ExampleCategory =>
  (EXAMPLE_CATEGORIES as readonly string[]).includes(value);

export const isExampleSort = (value: string): value is ExampleSort =>
  (EXAMPLE_SORTS as readonly string[]).includes(value);
