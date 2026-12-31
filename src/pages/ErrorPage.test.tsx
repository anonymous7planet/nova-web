import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import ErrorPage from './ErrorPage';

function renderAt(entries: string[]) {
  const router = createMemoryRouter(
    [
      { path: '/faq', element: <p>이전 화면</p> },
      { path: '/error', element: <ErrorPage /> },
    ],
    { initialEntries: entries },
  );
  render(<RouterProvider router={router} />);
  return router;
}

describe('ErrorPage', () => {
  it('"다시 시도"를 누르면 이전 화면으로 돌아간다', async () => {
    const router = renderAt(['/faq']);
    await router.navigate('/error');
    await userEvent.click(await screen.findByRole('button', { name: '다시 시도' }));
    expect(await screen.findByText('이전 화면')).toBeInTheDocument();
  });

  it('주소로 바로 들어오면 "다시 시도" 없이 홈 링크만 보여 준다', () => {
    renderAt(['/error']);
    expect(screen.queryByRole('button', { name: '다시 시도' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: '홈으로' })).toHaveAttribute('href', '/');
  });
});
