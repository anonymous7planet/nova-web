/**
 * 소개 페이지 미리 만들기(프리렌더)
 *
 * 비유: JSP·Thymeleaf 처럼 서버에서 HTML 을 만들어 두는 것. 다만 요청마다가 아니라 빌드할 때 한 번만 만든다.
 * 검색 로봇과 카카오톡 미리보기처럼 JS 를 실행하지 않는 곳도 내용을 읽을 수 있다.
 *
 * 순서 (`npm run build`)
 * 1. 이 파일을 Node 에서 실행할 수 있게 빌드한다 (`vite build --ssr`)
 * 2. 본 빌드에서 `render()` 결과를 index.html 의 `<!--prerender-->` 자리에 넣는다 (vite.config.ts)
 *
 * 미리 만드는 언어는 기본 언어(VITE_DEFAULT_LANGUAGE)다. 다른 언어 방문자는 앱이 뜨면 자기 언어로 바뀐다.
 */
import { renderToString } from 'react-dom/server';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { RootLayout } from '@/app/RootLayout';
import AppPage from '@/pages/AppPage';
import HomePage from '@/pages/HomePage';
import HowPage from '@/pages/HowPage';
import { env } from '@/shared/config/env';
import i18n, { i18nReady } from '@/shared/i18n';

/**
 * 미리 만드는 화면. 여기에 더하면 빌드 결과에 `{주소}.html` 이 생긴다.
 * 서버에서 받는 내용이 없는 소개 화면만 넣는다. 라우터(app/router.tsx)에서도 `lazy` 없이 바로 넣어야 깜빡이지 않는다.
 */
export const PRERENDER_PAGES = [
  { path: '/', Component: HomePage },
  { path: '/how', Component: HowPage },
  { path: '/app', Component: AppPage },
];

/**
 * 소개 화면 하나의 HTML 을 만든다.
 *
 * @example
 * await render('/how'); // '<div class="flex min-h-dvh flex-col"><header …'
 */
export async function render(path = '/'): Promise<string> {
  await i18nReady;
  // Node 에도 navigator.language 가 있어서, 만드는 컴퓨터 언어가 아니라 기본 언어로 고정한다
  await i18n.changeLanguage(env.defaultLanguage);
  const router = createMemoryRouter([{ element: <RootLayout />, children: PRERENDER_PAGES }], {
    initialEntries: [path],
  });
  return renderToString(<RouterProvider router={router} />);
}
