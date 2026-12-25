import { useQuery } from '@tanstack/react-query';
import { useCodeLanguage } from '@/shared/hooks/useCodeLanguage';
import { faqApi } from './api';

/**
 * FAQ 전체 (보여 줄 순서대로)
 *
 * @example const { data } = useFaqs();
 */
export function useFaqs() {
  const language = useCodeLanguage();
  return useQuery({
    queryKey: ['faqs', language],
    queryFn: faqApi.list,
    meta: { skipGlobalErrorHandler: true },
  });
}
