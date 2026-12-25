/**
 * 팝업·배너 API (nova-api `DisplayController`, 로그인 없이 호출)
 */
import { http } from '@/shared/api/http';
import { SITE_CODE } from '@/shared/api/site';

export interface DisplayItem {
  displayId: number;
  shape: 'CENTER_POPUP' | 'BOTTOM_POPUP' | 'TOP_BANNER';
  title: string;
  /** 일반 글자 (HTML 아님) */
  content: string | null;
  /** null 이면 버튼 없음 */
  buttonText: string | null;
  linkUrl: string | null;
}

export interface Displays {
  popups: DisplayItem[];
  banners: DisplayItem[];
}

export const MAX_POPUPS = 3;
export const MAX_BANNERS = 2;

export const displayApi = {
  list: () => http.get<Displays>('/api/system/v1/displays', { params: { site: SITE_CODE } }),
};
