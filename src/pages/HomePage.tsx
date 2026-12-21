/**
 * 홈 화면 (`/`, 로그인 필요)
 *
 * 예시 화면이다. 새 프로젝트에서는 이 파일을 지우고 실제 화면을 만든다.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GenderCode, useAuthStore } from '@/features/auth';
import { useFormatter } from '@/shared/hooks/useFormatter';

export default function HomePage() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const f = useFormatter();
  const gender = GenderCode.fromCode(user?.gender);
  // 렌더 함수 안에서 new Date() 를 바로 부르면 그릴 때마다 값이 달라지므로 처음 한 번만 만든다
  const [today] = useState(() => new Date());

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">
        {user ? t('home.welcome', { name: user.name }) : t('home.guest')}
      </h1>
      {user && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-xl bg-white p-4 text-sm shadow-sm">
          <dt className="text-gray-500">Email</dt>
          <dd>{user.email}</dd>
          {gender && (
            <>
              <dt className="text-gray-500">Gender</dt>
              <dd>{t(gender.labelKey)}</dd>
            </>
          )}
          <dt className="text-gray-500">Today</dt>
          <dd>{f.date(today, 'LL')}</dd>
        </dl>
      )}
    </section>
  );
}
