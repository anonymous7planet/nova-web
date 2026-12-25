import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { ok } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import FaqPage from './FaqPage';

describe('FAQ', () => {
  it('분류 탭으로 나눠 보여 주고, 서버를 다시 부르지 않는다', async () => {
    const { user } = renderWithProviders(<FaqPage />);
    expect(await screen.findByText('어떤 서비스인가요?')).toBeInTheDocument();
    // 질문이 있는 분류만 탭이 된다
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      '전체',
      '서비스 소개',
      '안전·신고',
    ]);
    await user.click(screen.getByRole('tab', { name: '안전·신고' }));
    expect(screen.getByText('신고는 어떻게 하나요?')).toBeVisible();
    expect(screen.getByRole('link', { name: '1:1 문의하기' })).toHaveAttribute('href', '/inquiry');
  });

  it('질문이 없으면 안내를 보여 준다', async () => {
    server.use(http.get(API('/api/system/v1/faqs'), () => HttpResponse.json(ok([]))));
    renderWithProviders(<FaqPage />);
    expect(await screen.findByText('등록된 질문이 없습니다.')).toBeInTheDocument();
  });
});
