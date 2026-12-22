/**
 * 모든 화면의 공통 틀
 *
 * - 앱 시작 시 로그인 상태 복원 (`useAuthBootstrap`)
 * - 전역 이벤트 처리: 세션 만료 → 로그인 화면, PAGE 오류 → 오류 화면
 * - 상단 바(앱 이름·언어 선택·내 정보 링크·로그인/로그아웃)
 */
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet, useNavigate } from 'react-router';
import { useAuthBootstrap, useAuthStore, useLogout } from '@/features/auth';
import { eventBus } from '@/shared/lib/eventBus';
import { Button } from '@/shared/ui/Button';
import { LanguageSelect } from '@/shared/ui/LanguageSelect';

export function RootLayout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const status = useAuthBootstrap();
  const logout = useLogout();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    const offExpired = eventBus.on('auth:sessionExpired', () => {
      useAuthStore.getState().signOut();
      void navigate('/login', { replace: true });
    });
    const offPage = eventBus.on('error:page', (payload) => {
      void navigate('/error', { state: payload });
    });
    return () => {
      offExpired();
      offPage();
    };
  }, [navigate]);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-4">
          <Link to="/" className="text-lg font-bold text-primary">
            {t('app.name')}
          </Link>
          <div className="flex items-center gap-2">
            <LanguageSelect />
            {status === 'authenticated' ? (
              <>
                <Link
                  to="/me"
                  className="max-w-24 truncate text-sm font-medium text-gray-700 hover:text-primary"
                >
                  {user?.name ?? t('nav.me')}
                </Link>
                <Button
                  size="sm"
                  variant="outline"
                  loading={logout.isPending}
                  onClick={() =>
                    logout.mutate(undefined, { onSettled: () => void navigate('/login') })
                  }
                >
                  {t('nav.logout')}
                </Button>
              </>
            ) : (
              status === 'unauthenticated' && (
                <Button size="sm" onClick={() => void navigate('/login')}>
                  {t('nav.login')}
                </Button>
              )
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
