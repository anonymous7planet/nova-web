import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from './router';

vi.mock('@/pages/FaqPage', () => {
  throw new Error('화면 코드 로딩 실패');
});

describe('router', () => {
  it('화면 코드를 받지 못하면 서비스 오류 화면과 "다시 시도"를 보여 준다', async () => {
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/faq'] })} />);
    expect(await screen.findByRole('heading', { name: '문제가 발생했습니다' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '다시 시도' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '홈으로' })).toBeInTheDocument();
  });
});
