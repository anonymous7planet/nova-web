/**
 * 목록 예제 API
 *
 * ⚠️ nova-api에 일반 사용자용 목록 API가 없어 **앱 안 가짜 데이터**로 응답한다.
 * 응답 모양은 실제 서버와 같은 `NovaPagingResponse` 이므로, 실제 API가 생기면 함수 안만 바꾸면 된다.
 *
 * ```ts
 * // 실제 API로 바꿀 때 (Spring Pageable: page·size·sort 쿼리)
 * fetchExamplePosts: (query) =>
 *   http.get<NovaPagingResponse<ExamplePost>>(EXAMPLE_POST_API.LIST, { params: query }),
 * ```
 *
 * @example
 * const page = await examplePostApi.fetchExamplePosts({ page: 0, size: 10, keyword: '', category: '', sort: 'createdAt,desc' });
 */
import type { NovaPagingResponse } from '@/shared/api/types';
import { sleep } from '@/shared/utils/async';
import { paginate } from '@/shared/utils/pagination';
import { FAKE_POSTS } from '../model/fakePosts';
import type { ExamplePost, ExamplePostQuery } from '../model/types';

export const EXAMPLE_POST_API = {
  /** 실제 API가 생기면 쓸 주소 (예시) */
  LIST: '/api/example/v1/posts',
} as const;

/** 가짜 응답 지연 (로딩 표시를 볼 수 있게). 테스트에서는 기다리지 않는다 */
const FAKE_DELAY_MS = import.meta.env.MODE === 'test' ? 0 : 300;

/** 서버가 할 일(검색·필터·정렬)을 흉내 낸다 */
function query(items: readonly ExamplePost[], { keyword, category, sort }: ExamplePostQuery) {
  const word = keyword.trim().toLowerCase();
  const [field = 'createdAt', direction = 'desc'] = sort.split(',');
  const sign = direction === 'asc' ? 1 : -1;
  return items
    .filter((post) => (word ? post.title.toLowerCase().includes(word) : true))
    .filter((post) => (category ? post.category === category : true))
    .toSorted((a, b) => {
      const x = a[field as keyof ExamplePost];
      const y = b[field as keyof ExamplePost];
      const compared =
        typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      return compared * sign || a.id - b.id;
    });
}

export const examplePostApi = {
  fetchExamplePosts: async (params: ExamplePostQuery): Promise<NovaPagingResponse<ExamplePost>> => {
    await sleep(FAKE_DELAY_MS);
    return paginate(query(FAKE_POSTS, params), params.page, params.size);
  },
};
