/**
 * 목록 예제 조회 훅
 *
 * 조건이 바뀌어 다시 받는 동안에는 이전 페이지를 그대로 보여 준다 (`keepPreviousData`, 표가 깜빡이지 않음).
 *
 * @example
 * const posts = useExamplePosts(list.params);
 * <DataTable rows={posts.data?.content} isLoading={posts.isPending} ... />
 */
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { examplePostApi } from '../api/examplePostApi';
import type { ExamplePostQuery } from '../model/types';

export const examplePostKeys = {
  all: ['examples', 'posts'] as const,
  list: (query: ExamplePostQuery) => [...examplePostKeys.all, query] as const,
};

export function useExamplePosts(query: ExamplePostQuery) {
  return useQuery({
    queryKey: examplePostKeys.list(query),
    queryFn: () => examplePostApi.fetchExamplePosts(query),
    placeholderData: keepPreviousData,
  });
}
