/**
 * 앱 시작점 (Spring 의 `main()` + `SpringApplication.run()` 같은 곳)
 *
 * 순서: 전역 CSS → 다국어 초기화 → Provider 로 감싸기 → 라우터 그리기
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import './index.css';
import '@/shared/i18n';
import { AppProviders } from './app/providers/AppProviders';
import { router } from './app/router';

const root = document.getElementById('root');
if (!root) throw new Error('#root 요소를 찾을 수 없습니다. index.html 을 확인하세요.');

createRoot(root).render(
  <StrictMode>
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  </StrictMode>,
);
