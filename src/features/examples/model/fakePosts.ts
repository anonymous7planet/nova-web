/**
 * 목록 예제용 가짜 데이터 57건 (늘 같은 값이 나오도록 계산으로 만든다)
 *
 * ⚠️ 실제 API가 생기면 이 파일은 지운다.
 */
import type { ExampleCategory, ExamplePost } from './types';

const CATEGORIES: ExampleCategory[] = ['NOTICE', 'EVENT', 'UPDATE'];
const TOPICS = [
  '서비스 점검 안내',
  '신규 기능 소개',
  '겨울 이벤트',
  '약관 변경 안내',
  '앱 업데이트',
];

export const FAKE_POSTS: readonly ExamplePost[] = Array.from({ length: 57 }, (_, index) => {
  const id = index + 1;
  const day = String((index % 28) + 1).padStart(2, '0');
  const month = index < 28 ? '11' : '12';
  return {
    id,
    title: `${TOPICS[index % TOPICS.length]} ${id}`,
    category: CATEGORIES[index % CATEGORIES.length] ?? 'NOTICE',
    views: (id * 37) % 500,
    createdAt: `2026-${month}-${day}T09:${String(index % 60).padStart(2, '0')}:00`,
  };
});
