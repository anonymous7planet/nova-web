import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { createQueryClient } from '@/app/queryClient';
import { useAuthStore } from '@/features/auth';
import { tokenStore } from '@/shared/auth/tokenStore';
import { ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import type * as SignupModule from '@/features/signup';
import SignupPage from './SignupPage';

// 가입 폼은 따로 테스트하므로, 여기서는 "가입 성공" 과 "사진까지 완료" 만 흉내 낸다
vi.mock('@/features/signup', async (importOriginal) => ({
  ...(await importOriginal<typeof SignupModule>()),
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
    await userEvent.click(await screen.findByRole('button', { name: '가입 성공' }));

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

  describe('가입 인원 마감', () => {
    const availability = (data: Record<string, boolean>) =>
      server.use(
        http.get(API('/api/auth/v1/signup/availability'), () =>
          HttpResponse.json(
            ok({
              maleAvailable: true,
              femaleAvailable: true,
              otherAvailable: true,
              dailyAvailable: true,
              ...data,
            }),
          ),
        ),
      );

    it('오늘 인원이 차면 가입 폼 대신 "오늘 마감" 안내를 보여 준다', async () => {
      availability({ dailyAvailable: false });
      renderAt('/signup');
      expect(await screen.findByText('오늘 가입이 마감되었습니다')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: '가입 성공' })).not.toBeInTheDocument();
      expect(screen.getByRole('link', { name: '로그인' })).toBeInTheDocument();
    });

    it('모든 성별의 정원이 차면 "정원 마감" 안내를 보여 준다', async () => {
      availability({ maleAvailable: false, femaleAvailable: false, otherAvailable: false });
      renderAt('/signup');
      expect(await screen.findByText('가입 정원이 모두 찼습니다')).toBeInTheDocument();
    });

    it('일부 성별만 차면 가입 폼을 보여 준다', async () => {
      availability({ femaleAvailable: false });
      renderAt('/signup');
      expect(await screen.findByRole('button', { name: '가입 성공' })).toBeInTheDocument();
    });

    it('가입 가능 여부를 받는 중에도 폼을 바로 보여 준다 (화면이 밀리지 않게)', async () => {
      server.use(
        http.get(API('/api/auth/v1/signup/availability'), async () => {
          await delay('infinite');
          return HttpResponse.json({});
        }),
      );
      renderAt('/signup');
      expect(await screen.findByRole('button', { name: '가입 성공' })).toBeInTheDocument();
    });

    it('가입 가능 여부를 받지 못하면 가입을 막지 않는다 (가입할 때 서버가 다시 검사)', async () => {
      server.use(
        http.get(API('/api/auth/v1/signup/availability'), () =>
          HttpResponse.json({}, { status: 500 }),
        ),
      );
      renderAt('/signup');
      expect(await screen.findByRole('button', { name: '가입 성공' })).toBeInTheDocument();
    });
  });
});
