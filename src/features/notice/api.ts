/**
 * 공지사항 API (nova-api `NoticeController`, 로그인 없이 호출)
 */
import { http } from '@/shared/api/http';
import { SITE_CODE } from '@/shared/api/site';
import type { NovaPagingResponse } from '@/shared/api/types';

export interface NoticeItem {
  noticeId: number;
  title: string;
  pinned: boolean;
  /** 게시 일시 (한국 시간, `yyyy-MM-dd HH:mm:ss`) */
  publishAt: string;
}

export interface Notice extends NoticeItem {
  /** 일반 글자 (HTML 아님). 줄바꿈이 들어 있을 수 있다 */
  content: string;
}

export const NOTICE_PAGE_SIZE = 10;

export const noticeApi = {
  list: (page: number) =>
    http.get<NovaPagingResponse<NoticeItem>>('/api/system/v1/notices', {
      params: { site: SITE_CODE, page, size: NOTICE_PAGE_SIZE },
    }),
  detail: (noticeId: number) => http.get<Notice>(`/api/system/v1/notices/${noticeId}`),
};
