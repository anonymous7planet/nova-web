/**
 * FAQ API (nova-api `FaqController`, 로그인 없이 호출). 전체를 한 번에 받아 화면에서 분류한다.
 */
import { http } from '@/shared/api/http';
import { SITE_CODE } from '@/shared/api/site';

export const FAQ_CATEGORIES = ['SERVICE', 'ACCOUNT', 'MATCHING', 'SAFETY', 'OTHER'] as const;
export type FaqCategory = (typeof FAQ_CATEGORIES)[number];

export interface Faq {
  faqId: number;
  category: FaqCategory;
  question: string;
  answer: string;
}

export const faqApi = {
  list: () => http.get<Faq[]>('/api/system/v1/faqs', { params: { site: SITE_CODE } }),
};
