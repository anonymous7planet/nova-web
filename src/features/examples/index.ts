/**
 * 목록 화면 예제 기능의 공개 API. 다른 곳에서는 이 파일로만 가져다 쓴다.
 *
 * 새 목록 화면을 만들 때 이 폴더를 복사해 이름·필드·API만 바꾼다 (`docs/conventions.md` 목록 화면).
 */
export { EXAMPLE_POST_API, examplePostApi } from './api/examplePostApi';
export { ExamplePostFilters, type ExamplePostFiltersProps } from './components/ExamplePostFilters';
export { examplePostKeys, useExamplePosts } from './hooks/useExamplePosts';
export {
  EXAMPLE_CATEGORIES,
  EXAMPLE_POST_QUERY_DEFAULTS,
  EXAMPLE_SORTS,
  isExampleCategory,
  isExampleSort,
  type ExampleCategory,
  type ExamplePost,
  type ExamplePostQuery,
  type ExampleSort,
} from './model/types';
