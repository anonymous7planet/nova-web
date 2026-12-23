/**
 * 설정 화면 (`/settings`, 로그인하지 않아도 볼 수 있다)
 *
 * - 언어: 화면 언어 바꾸기 (이 기기에 저장)
 * - 알림: 전체·공지·이벤트 알림 켜기/끄기 (이 기기에 저장)
 * - 앱 정보: 앱 이름·버전 (버전은 package.json 의 version)
 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AgreementSettings } from '@/features/account';
import { useAuthStore } from '@/features/auth';
import { useMyInfo } from '@/features/profile';
import { NotificationSettings } from '@/features/settings';
import { env } from '@/shared/config/env';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LanguageSelect } from '@/shared/ui/LanguageSelect';
import { Spinner } from '@/shared/ui/Spinner';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold text-gray-500">{title}</h2>
      {children}
    </section>
  );
}

export default function SettingsPage() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
      <h1 className="text-2xl font-bold">{t('settings.title')}</h1>

      <Section title={t('settings.language')}>
        <LanguageSelect className="h-11 w-full text-base" />
      </Section>

      <Section title={t('settings.notification.title')}>
        <NotificationSettings />
      </Section>

      <MyAgreements />

      <Section title={t('settings.appInfo.title')}>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="text-gray-500">{t('settings.appInfo.name')}</dt>
          <dd className="text-right">{env.appName}</dd>
          <dt className="text-gray-500">{t('settings.appInfo.version')}</dt>
          <dd className="text-right">v{env.appVersion}</dd>
        </dl>
      </Section>
    </div>
  );
}

/** 로그인했을 때만 선택 약관 동의를 보여 준다 (서버 내 정보에서 읽음) */
function MyAgreements() {
  const { t } = useTranslation();
  const authenticated = useAuthStore((s) => s.status === 'authenticated');
  if (!authenticated) return null;
  return (
    <Section title={t('settings.agreements.title')}>
      <AgreementLoader />
    </Section>
  );
}

function AgreementLoader() {
  const { data: info, isError, refetch } = useMyInfo();
  if (isError) return <ErrorState onRetry={() => void refetch()} />;
  if (!info) return <Spinner />;
  return <AgreementSettings agreements={info.account.agreements} />;
}
