import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useCodeLanguage } from '@/shared/hooks/useCodeLanguage';
import { noticeApi } from './api';

/**
 * 공지 목록 한 페이지. 언어가 바뀌면 그 언어로 다시 받는다.
 *
 * @example const { data } = useNotices(0);
 */
export function useNotices(page: number) {
  const language = useCodeLanguage();
  return useQuery({
    queryKey: ['notices', language, page],
    queryFn: () => noticeApi.list(page),
    placeholderData: keepPreviousData,
    meta: { skipGlobalErrorHandler: true },
  });
}

/**
 * 공지 한 건. `noticeId` 가 null 이면 조회하지 않는다.
 *
 * @example const { data, error } = useNotice(1);
 */
export function useNotice(noticeId: number | null) {
  const language = useCodeLanguage();
  return useQuery({
    queryKey: ['notice', language, noticeId],
    queryFn: () => noticeApi.detail(noticeId as number),
    enabled: noticeId !== null,
    meta: { skipGlobalErrorHandler: true },
  });
}
