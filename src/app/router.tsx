/**
 * 화면 주소(라우트) 목록 — React Router
 *
 * 비유: Spring MVC 의 `@RequestMapping` 목록. 주소마다 보여 줄 화면(컴포넌트)을 정한다.
 *
 * - 로그인이 필요한 화면은 `RequireAuth` 의 children 에 넣는다.
 * - 화면 코드는 `lazy` 로 나눠 받는다 (처음 접속이 빨라진다).
 *
 * 새 화면 추가: `src/pages/XxxPage.tsx` 만들기 → 아래 목록에 한 줄 추가
 */
import { createBrowserRouter, type RouteObject } from 'react-router';
import { RequireAuth } from '@/features/auth';
import { PageLoading } from '@/shared/ui/PageLoading';
import { AuthLayout } from './AuthLayout';
import { RootLayout } from './RootLayout';
import type { RouteHandle } from './routeHandle';

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    // 첫 화면 코드를 받아오는 동안 보여 줄 로딩 표시
    HydrateFallback: PageLoading,
    children: [
      // 로그인 전 화면: 상단 바 버튼을 숨기고, 아래에 언어 선택을 둔다
      {
        element: <AuthLayout />,
        handle: { hideHeaderActions: true } satisfies RouteHandle,
        children: [
          { path: '/login', lazy: () => import('@/pages/LoginPage').then(toRoute) },
          { path: '/signup', lazy: () => import('@/pages/SignupPage').then(toRoute) },
          { path: '/find-email', lazy: () => import('@/pages/FindEmailPage').then(toRoute) },
          {
            path: '/reset-password',
            lazy: () => import('@/pages/ResetPasswordPage').then(toRoute),
          },
        ],
      },
      // 누구나 볼 수 있는 화면
      { path: '/error', lazy: () => import('@/pages/ErrorPage').then(toRoute) },
      { path: '/settings', lazy: () => import('@/pages/SettingsPage').then(toRoute) },
      // 개발 모드에서만 여는 예제 화면 (운영 빌드에는 들어가지 않음)
      ...(import.meta.env.DEV
        ? [
            {
              path: '/examples/list',
              lazy: () => import('@/pages/ExampleListPage').then(toRoute),
            },
          ]
        : []),

      // 로그인해야 볼 수 있는 화면
      {
        element: <RequireAuth />,
        children: [
          { index: true, lazy: () => import('@/pages/HomePage').then(toRoute) },
          { path: '/me', lazy: () => import('@/pages/MyPage').then(toRoute) },
          { path: '/me/photos', lazy: () => import('@/pages/ProfilePhotoPage').then(toRoute) },
          { path: '/me/edit', lazy: () => import('@/pages/ProfileEditPage').then(toRoute) },
          {
            path: '/me/password',
            lazy: () => import('@/pages/PasswordChangePage').then(toRoute),
          },
          { path: '/me/withdraw', lazy: () => import('@/pages/WithdrawPage').then(toRoute) },
        ],
      },

      { path: '*', lazy: () => import('@/pages/NotFoundPage').then(toRoute) },
    ],
  },
];

/** 페이지 파일의 default export 를 라우트의 Component 로 쓴다 */
function toRoute(module: { default: React.ComponentType }) {
  return { Component: module.default };
}

export const router = createBrowserRouter(routes);
