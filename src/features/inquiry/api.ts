/**
 * 비회원 1:1 문의 API (nova-api `GuestInquiryController`, 로그인 없이 호출)
 *
 * ⚠️ 접수 번호와 조회 비밀번호는 주소(URL)에 넣거나 브라우저에 저장하지 않는다.
 */
import { http } from '@/shared/api/http';

export const INQUIRY_CATEGORIES = ['SERVICE', 'SIGNUP', 'PARTNERSHIP', 'OTHER'] as const;
export type InquiryCategory = (typeof INQUIRY_CATEGORIES)[number];

export interface CreateInquiryRequest {
  category: InquiryCategory;
  name: string;
  email: string;
  title: string;
  content: string;
  password: string;
  privacyAgreedYn: 'Y';
}

export interface CreatedInquiry {
  /** 접수 번호 (예: 7KQ2-M9XD-R4TA) */
  inquiryNo: string;
  inquiredAt: string;
}

export interface LookupRequest {
  inquiryNo: string;
  password: string;
}

export interface InquiryDetail {
  category: InquiryCategory;
  title: string;
  content: string;
  status: 'RECEIVED' | 'ANSWERED';
  inquiredAt: string;
  answer: string | null;
  answeredAt: string | null;
}

export const inquiryApi = {
  create: (body: CreateInquiryRequest) =>
    http.post<CreatedInquiry>('/api/member/v1/guest-inquiries', body),
  lookup: (body: LookupRequest) =>
    http.post<InquiryDetail>('/api/member/v1/guest-inquiries/lookup', body),
};
