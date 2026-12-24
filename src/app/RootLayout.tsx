/**
 * 모든 화면의 공통 틀
 *
 * - 앱 시작 시 로그인 상태 복원 (`useAuthBootstrap`)
 * - 전역 이벤트 처리: 세션 만료 → 로그인 화면, PAGE 오류 → 오류 화면
 * - 상단 바: 앱 이름 · 내 정보(이름) 또는 로그인 버튼 · 설정(⚙)
 *   언어 변경은 설정 화면, 로그아웃은 내 정보 화면에서 한다
 *   로그인·회원가입 화면에서는 오른쪽 버튼을 숨긴다 (router.tsx 의 handle.hideHeaderActions)
 */
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet, useMatches, useNavigate } from 'react-router';
import { useAuthBootstrap, useAuthStore } from '@/features/auth';
import { env } from '@/shared/config/env';
import { eventBus } from '@/shared/lib/eventBus';
import { Button } from '@/shared/ui/Button';
import { isRouteHandle } from './routeHandle';

export function RootLayout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const status = useAuthBootstrap();
  const user = useAuthStore((s) => s.user);
  const hideHeaderActions = useMatches().some(
    (match) => isRouteHandle(match.handle) && match.handle.hideHeaderActions,
  );

  useEffect(() => {
    const offExpired = eventBus.on('auth:sessionExpired', () => {
      useAuthStore.getState().signOut();
      queryClient.clear(); // 이전 사용자의 내 정보 등 캐시 삭제
      void navigate('/login', { replace: true });
    });
    const offPage = eventBus.on('error:page', (payload) => {
      void navigate('/error', { state: payload });
    });
    return () => {
      offExpired();
      offPage();
    };
  }, [navigate, queryClient]);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-4">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold text-primary">
            {/* 로고는 꾸밈용(alt="")이라 링크 이름은 앱 이름만 읽힌다 */}
            <img src="/favicon.svg" alt="" width={28} height={28} className="size-7" />
            {env.appName}
          </Link>
          {!hideHeaderActions && (
            <div className="flex items-center gap-1">
              {status === 'authenticated' && (
                <Link
                  to="/me"
                  className="max-w-32 truncate rounded-md px-2 py-1 text-sm font-medium text-foreground hover:text-primary"
                >
                  {user?.name ?? t('nav.me')}
                </Link>
              )}
              {status === 'unauthenticated' && (
                <Button size="sm" onClick={() => void navigate('/login')}>
                  {t('nav.login')}
                </Button>
              )}
              <Link
                to="/settings"
                aria-label={t('nav.settings')}
                title={t('nav.settings')}
                className="grid size-10 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
              >
                <GearIcon />
              </Link>
            </div>
          )}
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}

/** 설정 아이콘 (톱니바퀴) */
function GearIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}
