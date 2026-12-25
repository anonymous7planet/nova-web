import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { fail, ok } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import NoticeDetailPage from './NoticeDetailPage';
import NoticeListPage from './NoticeListPage';

const renderAt = (route: string) =>
  renderWithProviders(
    <Routes>
      <Route path="/notices" element={<NoticeListPage />} />
      <Route path="/notices/:noticeId" element={<NoticeDetailPage />} />
    </Routes>,
    { route },
  );

describe('공지사항', () => {
  it('NOVA_WEB 공지를 보여 주고, 고정 공지 표시와 페이지 이동이 된다', async () => {
    const queries: string[] = [];
    server.use(
      http.get(API('/api/system/v1/notices'), ({ request }) => {
        const url = new URL(request.url);
        queries.push(url.search);
        return HttpResponse.json(
          ok({
            content: [
              { noticeId: 2, title: '점검 안내', pinned: true, publishAt: '2026-12-24 10:00:00' },
            ],
            page: Number(url.searchParams.get('page')),
            totalPages: 2,
          }),
        );
      }),
    );
    const { user } = renderAt('/notices');
    expect(await screen.findByText('점검 안내')).toBeInTheDocument();
    expect(screen.getByText('중요')).toBeInTheDocument();
    expect(queries[0]).toBe('?site=NOVA_WEB&page=0&size=10');

    await user.click(screen.getByRole('button', { name: /다음/ }));
    await vi.waitFor(() => expect(queries.at(-1)).toContain('page=1'));
  });

  it('공지가 없으면 안내를 보여 준다', async () => {
    server.use(
      http.get(API('/api/system/v1/notices'), () =>
        HttpResponse.json(ok({ content: [], page: 0, totalPages: 0 })),
      ),
    );
    renderAt('/notices');
    expect(await screen.findByText('등록된 공지가 없습니다.')).toBeInTheDocument();
  });

  it('상세: 본문을 HTML 이 아닌 글자로 보여 준다', async () => {
    renderAt('/notices/2');
    expect(await screen.findByText(/<b>둘째 줄<\/b>/)).toBeInTheDocument();
  });

  it.each(['/notices/999', '/notices/abc'])('없는 공지(%s)는 안내를 보여 준다', async (route) => {
    server.use(
      http.get(API('/api/system/v1/notices/:id'), () =>
        HttpResponse.json(fail({ code: 'SYSTEM-404-04' }), { status: 404 }),
      ),
    );
    renderAt(route);
    expect(await screen.findByText('없는 공지입니다.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '목록으로' })).toHaveAttribute('href', '/notices');
  });
});
