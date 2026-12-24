import { env } from '@/shared/config/env';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { useAuthStore } from '@/features/auth';
import { createQueryClient } from './queryClient';
import { AuthLayout } from './AuthLayout';
import { RootLayout } from './RootLayout';
import type { RouteHandle } from './routeHandle';

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      {
        element: <RootLayout />,
        children: [
          {
            element: <AuthLayout />,
            handle: { hideHeaderActions: true } satisfies RouteHandle,
            children: [{ path: '/login', element: <p>로그인 화면</p> }],
          },
          { path: '/settings', element: <p>설정 화면</p> },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

describe('RootLayout 상단 바', () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState({ user: null, status: 'checking' });
  });

  it('보통 화면에서는 로그인 버튼과 설정 링크를 보여 준다', async () => {
    renderAt('/settings');
    expect(await screen.findByRole('button', { name: '로그인' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '설정' })).toHaveAttribute('href', '/settings');
  });

  it('hideHeaderActions 화면(로그인·회원가입)에서는 오른쪽 버튼을 숨긴다', async () => {
    renderAt('/login');
    expect(await screen.findByText('로그인 화면')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '로그인' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '설정' })).not.toBeInTheDocument();
    // 앱 이름(홈 링크)은 그대로 보인다
    expect(screen.getByRole('link', { name: env.appName })).toBeInTheDocument();
  });

  it('왼쪽 위에 로고와 앱 이름을 보여 주고, 누르면 홈으로 간다', async () => {
    renderAt('/login');
    const home = await screen.findByRole('link', { name: env.appName });
    expect(home).toHaveAttribute('href', '/');
    expect(home.querySelector('img')).toHaveAttribute('src', '/favicon.svg');
  });

  it('로그인 전 화면(AuthLayout)에는 아래에 언어 선택이 있다', async () => {
    renderAt('/login');
    expect(await screen.findByRole('combobox', { name: /언어/ })).toBeInTheDocument();
  });

  it('보통 화면에는 언어 선택이 없다 (설정 화면에서 바꾼다)', async () => {
    renderAt('/settings');
    expect(await screen.findByText('설정 화면')).toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: /언어/ })).not.toBeInTheDocument();
  });
});
