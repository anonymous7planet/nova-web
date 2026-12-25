/**
 * 화면 주소(라우트) 목록 — React Router
 *
 * 비유: Spring MVC 의 `@RequestMapping` 목록. 주소마다 보여 줄 화면(컴포넌트)을 정한다.
 * 화면 코드는 `lazy` 로 나눠 받는다 (처음 접속이 빨라진다).
 *
 * 새 화면 추가: `src/pages/XxxPage.tsx` 만들기 → 아래 목록에 한 줄 추가
 */
import { createBrowserRouter, type RouteObject } from 'react-router';
import { PageLoading } from '@/shared/ui/PageLoading';
import { RootLayout } from './RootLayout';

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    // 첫 화면 코드를 받아오는 동안 보여 줄 로딩 표시
    HydrateFallback: PageLoading,
    children: [
      { index: true, lazy: () => import('@/pages/HomePage').then(toRoute) },
      { path: '/error', lazy: () => import('@/pages/ErrorPage').then(toRoute) },
      { path: '*', lazy: () => import('@/pages/NotFoundPage').then(toRoute) },
    ],
  },
];

/** 페이지 파일의 default export 를 라우트의 Component 로 쓴다 */
function toRoute(module: { default: React.ComponentType }) {
  return { Component: module.default };
}

export const router = createBrowserRouter(routes);
