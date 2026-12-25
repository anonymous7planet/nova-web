/**
 * 모든 화면의 공통 틀
 *
 * - 상단 바: 로고·앱 이름 (누르면 홈), 메뉴 (좁은 화면에서는 ≡ 버튼으로 펼친다)
 * - 아래쪽: 이름, 메뉴, 언어 선택
 * - 전역 이벤트 처리: PAGE 오류 → 오류 화면
 *
 * 상단 바 모양을 바꾸면 index.html 의 첫 화면 뼈대도 같이 맞춘다.
 */
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { env } from '@/shared/config/env';
import { eventBus } from '@/shared/lib/eventBus';
import { cn } from '@/shared/utils/cn';
import { LanguageSelect } from '@/shared/ui/LanguageSelect';

const NAV = [
  ['/how', 'how'],
  ['/app', 'app'],
  ['/notices', 'notices'],
  ['/faq', 'faq'],
  ['/inquiry', 'inquiry'],
] as const;

export function RootLayout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  useEffect(
    () =>
      eventBus.on('error:page', (payload) => {
        void navigate('/error', { state: payload });
      }),
    [navigate],
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4">
          <Link
            to="/"
            onClick={closeMenu}
            className="flex items-center gap-2 text-lg font-bold text-primary"
          >
            {/* 로고는 꾸밈용(alt="")이라 링크 이름은 앱 이름만 읽힌다 */}
            <img src="/favicon.svg" alt="" width={28} height={28} className="size-7" />
            {env.appName}
          </Link>
          <button
            type="button"
            aria-label={t('nav.menu')}
            aria-expanded={menuOpen}
            aria-controls="main-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="ml-auto grid size-10 place-items-center rounded-md text-2xl hover:bg-muted sm:hidden"
          >
            <span aria-hidden="true">{menuOpen ? '×' : '≡'}</span>
          </button>
          <nav
            id="main-menu"
            aria-label={t('nav.label')}
            className={cn(
              'absolute inset-x-0 top-14 flex-col border-b border-border bg-card p-2 text-sm font-medium sm:static sm:ml-auto sm:flex sm:flex-row sm:gap-1 sm:border-0 sm:bg-transparent sm:p-0',
              menuOpen ? 'flex' : 'hidden',
            )}
          >
            {NAV.map(([to, key]) => (
              <NavLink
                key={to}
                to={to}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `rounded-md px-3 py-3 whitespace-nowrap hover:bg-muted sm:px-2 sm:py-2 ${isActive ? 'text-primary' : ''}`
                }
              >
                {t(`nav.${key}`)}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>
      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-8 text-sm sm:flex-row sm:justify-between">
          <p className="font-bold text-primary">{env.appName}</p>
          <nav aria-label={t('nav.footer')}>
            <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2">
              {NAV.map(([to, key]) => (
                <li key={to}>
                  <Link to={to} className="text-muted-foreground hover:text-foreground">
                    {t(`nav.${key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <LanguageSelect className="h-9 border-transparent bg-transparent text-muted-foreground" />
        </div>
      </footer>
    </div>
  );
}
