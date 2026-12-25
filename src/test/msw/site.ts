/** 광고 사이트 화면(공지·FAQ·팝업·문의)의 가짜 데이터. E2E 도 함께 쓴다 */
export const NOTICES = [
  { noticeId: 2, title: '서비스 점검 안내', pinned: true, publishAt: '2026-12-24 10:00:00' },
  { noticeId: 1, title: '출시 준비 소식', pinned: false, publishAt: '2026-12-20 09:00:00' },
];

export const NOTICE_DETAIL = { ...NOTICES[0]!, content: '첫 줄입니다.\n<b>둘째 줄</b>' };

export const FAQS = [
  { faqId: 1, category: 'SERVICE', question: '어떤 서비스인가요?', answer: '만남 서비스입니다.' },
  { faqId: 2, category: 'SAFETY', question: '신고는 어떻게 하나요?', answer: '앱에서 신고합니다.' },
];
