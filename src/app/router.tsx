/**
 * 화면 주소(라우트) 목록 — React Router
 *
 * 비유: Spring MVC 의 `@RequestMapping` 목록. 주소마다 보여 줄 화면(컴포넌트)을 정한다.
 * 소개 화면(`/`, `/how`, `/app`)을 뺀 화면 코드는 `lazy` 로 나눠 받는다 (처음 접속이 빨라진다).
 *
 * 새 화면 추가: `src/pages/XxxPage.tsx` 만들기 → 아래 목록에 한 줄 추가
 */
import { createBrowserRouter, type RouteObject } from 'react-router';
import AppPage from '@/pages/AppPage';
import ErrorPage from '@/pages/ErrorPage';
import HomeRoute from '@/pages/HomeRoute';
import HowPage from '@/pages/HowPage';
import { PageLoading } from '@/shared/ui/PageLoading';
import { RootLayout } from './RootLayout';

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    // 첫 화면 코드를 받아오는 동안 보여 줄 로딩 표시
    HydrateFallback: PageLoading,
    children: [
      {
        // 화면 코드를 못 받았거나 그리다 실패하면 상·하단은 두고 오류 화면을 보여 준다
        errorElement: <ErrorPage onRetry={() => window.location.reload()} />,
        children: [
          // 소개 화면은 바로 포함한다: 미리 만든 HTML(src/prerender.tsx)이 로딩 표시로 바뀌며 깜빡이지 않게
          { index: true, Component: HomeRoute },
          { path: 'how', Component: HowPage },
          { path: 'app', Component: AppPage },
          { path: 'notices', lazy: () => import('@/pages/NoticeListPage').then(toRoute) },
          {
            path: 'notices/:noticeId',
            lazy: () => import('@/pages/NoticeDetailPage').then(toRoute),
          },
          { path: 'faq', lazy: () => import('@/pages/FaqPage').then(toRoute) },
          { path: 'inquiry', lazy: () => import('@/pages/InquiryPage').then(toRoute) },
          { path: 'inquiry/lookup', lazy: () => import('@/pages/InquiryLookupPage').then(toRoute) },
          { path: '/error', Component: ErrorPage },
          { path: '*', lazy: () => import('@/pages/NotFoundPage').then(toRoute) },
        ],
      },
    ],
  },
];

/** 페이지 파일의 default export 를 라우트의 Component 로 쓴다 */
function toRoute(module: { default: React.ComponentType }) {
  return { Component: module.default };
}

export const router = createBrowserRouter(routes);
