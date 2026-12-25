/**
 * 모든 화면의 공통 틀
 *
 * - 상단 바: 로고·앱 이름 (누르면 홈)
 * - 아래쪽: 언어 선택
 * - 전역 이벤트 처리: PAGE 오류 → 오류 화면
 *
 * 상단 바 모양을 바꾸면 index.html 의 첫 화면 뼈대도 같이 맞춘다.
 */
import { useEffect } from 'react';
import { Link, Outlet, useNavigate } from 'react-router';
import { env } from '@/shared/config/env';
import { eventBus } from '@/shared/lib/eventBus';
import { LanguageSelect } from '@/shared/ui/LanguageSelect';

export function RootLayout() {
  const navigate = useNavigate();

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
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-2 px-4">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold text-primary">
            {/* 로고는 꾸밈용(alt="")이라 링크 이름은 앱 이름만 읽힌다 */}
            <img src="/favicon.svg" alt="" width={28} height={28} className="size-7" />
            {env.appName}
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        <Outlet />
      </main>
      <footer className="flex justify-center px-4 py-4">
        <LanguageSelect className="h-9 border-transparent bg-transparent text-muted-foreground" />
      </footer>
    </div>
  );
}
