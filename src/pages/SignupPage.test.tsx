import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { createQueryClient } from '@/app/queryClient';
import { useAuthStore } from '@/features/auth';
import { tokenStore } from '@/shared/auth/tokenStore';
import { tokenInfo } from '@/test/msw/fixtures';
import SignupPage from './SignupPage';

// 가입 폼은 따로 테스트하므로, 여기서는 "가입 성공" 과 "사진까지 완료" 만 흉내 낸다
vi.mock('@/features/signup', () => ({
  SignupForm: ({
    onSignedUp,
    onComplete,
  }: {
    onSignedUp: (response: unknown) => void;
    onComplete: () => void;
  }) => (
    <>
      <button
        type="button"
        onClick={() =>
          onSignedUp({ email: 'new@nova.com', name: '홍길동', gender: 'M', tokenInfo: tokenInfo() })
        }
      >
        가입 성공
      </button>
      <button type="button" onClick={onComplete}>
        사진 완료
      </button>
    </>
  ),
}));

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/signup', element: <SignupPage /> },
      { path: '/', element: <p>홈 화면</p> },
    ],
    { initialEntries: [path] },
  );
  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
}

describe('SignupPage', () => {
  afterEach(() => {
    tokenStore.clear();
    useAuthStore.getState().signOut();
  });

  it('가입하면 바로 로그인되지만, 사진을 다 올릴 때까지 가입 화면에 머문다', async () => {
    const router = renderAt('/signup');
    await userEvent.click(screen.getByRole('button', { name: '가입 성공' }));

    expect(useAuthStore.getState().status).toBe('authenticated');
    expect(router.state.location.pathname).toBe('/signup');
    expect(screen.queryByRole('link', { name: '로그인' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '사진 완료' }));
    expect(await screen.findByText('홈 화면')).toBeInTheDocument();
    expect(useAuthStore.getState().user?.name).toBe('홍길동');
    expect(tokenStore.getAccessToken()).toBeTruthy();
  });

  it('이미 로그인한 사용자가 들어오면 홈으로 보낸다', async () => {
    useAuthStore.getState().signIn({ email: 'a@nova.com', name: '김', gender: 'F' });
    renderAt('/signup');
    expect(await screen.findByText('홈 화면')).toBeInTheDocument();
  });
});
