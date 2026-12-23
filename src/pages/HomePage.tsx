/**
 * 홈 화면 (`/`, 로그인 필요)
 *
 * 예시 화면이다. 새 프로젝트에서는 이 파일을 실제 첫 화면으로 바꾼다.
 * - 환영 카드: 이름·오늘 날짜
 * - 바로가기: 자주 쓰는 화면으로 가는 링크 모음
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useAuthStore } from '@/features/auth';
import { useFormatter } from '@/shared/hooks/useFormatter';

export default function HomePage() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const f = useFormatter();
  // 렌더 함수 안에서 new Date() 를 바로 부르면 그릴 때마다 값이 달라지므로 처음 한 번만 만든다
  const [today] = useState(() => new Date());

  return (
    <section className="flex flex-col gap-6">
      {/* 환영 카드 */}
      <div className="rounded-xl bg-primary p-5 text-primary-foreground shadow-sm">
        <p className="text-sm">
          {t('home.today')} · {f.date(today)}
        </p>
        <h1 className="mt-1 text-2xl font-bold">
          {user ? t('home.welcome', { name: user.name }) : t('home.guest')}
        </h1>
        <p className="mt-1 text-sm">{t('home.subtitle')}</p>
      </div>

      {/* 바로가기 */}
      <div>
        <h2 className="mb-2 text-sm font-semibold text-muted-foreground">{t('home.shortcut')}</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          <li>
            <Link
              to="/me"
              className="flex items-center justify-between gap-3 rounded-xl bg-card p-4 shadow-sm transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span>
                <span className="block font-semibold">{t('nav.me')}</span>
                <span className="block text-sm text-muted-foreground">{t('home.meDesc')}</span>
              </span>
              <span aria-hidden="true" className="text-xl text-primary">
                ›
              </span>
            </Link>
          </li>
          {/* 개발 모드에서만 보이는 예제 바로가기 */}
          {import.meta.env.DEV && (
            <li>
              <Link
                to="/examples/list"
                className="flex items-center justify-between gap-3 rounded-xl bg-card p-4 shadow-sm transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span>
                  <span className="block font-semibold">{t('exampleList.title')}</span>
                  <span className="block text-sm text-muted-foreground">
                    {t('exampleList.homeDesc')}
                  </span>
                </span>
                <span aria-hidden="true" className="text-xl text-primary">
                  ›
                </span>
              </Link>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
