/**
 * 설정 화면 (`/settings`, 로그인하지 않아도 볼 수 있다)
 *
 * - 언어: 화면 언어 바꾸기 (이 기기에 저장)
 * - 화면 테마: 밝게·어둡게·기기 설정 따르기 (이 기기에 저장)
 * - 알림: 전체·공지·이벤트 알림 켜기/끄기 (이 기기에 저장)
 * - 앱 정보: 앱 이름·버전 (버전은 package.json 의 version)
 */
import { useTranslation } from 'react-i18next';
import { AgreementSettings } from '@/features/account';
import { useAuthStore } from '@/features/auth';
import { useMyInfo } from '@/features/profile';
import { NotificationSettings, ThemeSettings } from '@/features/settings';
import { env } from '@/shared/config/env';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LanguageSelect } from '@/shared/ui/LanguageSelect';
import { Skeleton, SkeletonArea } from '@/shared/ui/Skeleton';

export default function SettingsPage() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
      <h1 className="text-2xl font-bold">{t('settings.title')}</h1>

      <Card as="section" title={t('settings.language')}>
        <LanguageSelect className="h-11 w-full text-base" />
      </Card>

      <Card as="section" title={t('settings.theme.title')}>
        <ThemeSettings />
      </Card>

      <Card as="section" title={t('settings.notification.title')}>
        <NotificationSettings />
      </Card>

      <MyAgreements />

      <Card as="section" title={t('settings.appInfo.title')}>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="text-muted-foreground">{t('settings.appInfo.name')}</dt>
          <dd className="text-right">{env.appName}</dd>
          <dt className="text-muted-foreground">{t('settings.appInfo.version')}</dt>
          <dd className="text-right">v{env.appVersion}</dd>
        </dl>
      </Card>
    </div>
  );
}

/** 로그인했을 때만 선택 약관 동의를 보여 준다 (서버 내 정보에서 읽음) */
function MyAgreements() {
  const { t } = useTranslation();
  const authenticated = useAuthStore((s) => s.status === 'authenticated');
  if (!authenticated) return null;
  return (
    <Card as="section" title={t('settings.agreements.title')}>
      <AgreementLoader />
    </Card>
  );
}

function AgreementLoader() {
  const { data: info, isError, refetch } = useMyInfo();
  if (isError) return <ErrorState onRetry={() => void refetch()} />;
  if (!info)
    return (
      <SkeletonArea className="flex flex-col gap-3">
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-full" />
      </SkeletonArea>
    );
  return <AgreementSettings agreements={info.account.agreements} />;
}
