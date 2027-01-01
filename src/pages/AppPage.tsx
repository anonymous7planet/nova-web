/**
 * 앱 소개 (`/app`): 앱에서 할 수 있는 일과 설치 안내.
 * ⚠️ 아직 출시 전이라 설치 버튼이 없다. 출시하면 `install` 영역에 스토어 링크를 넣는다.
 */
import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';

const FEATURES = [
  ['meeting', '🎉'],
  ['daily', '💌'],
  ['friend', '🤝'],
  ['chat', '💬'],
  ['notification', '🔔'],
  ['safety', '🛡️'],
] as const;

export default function AppPage() {
  const { t } = useTranslation('landing');

  return (
    <div className="flex flex-col gap-8 lg:py-8">
      <header className="text-center">
        <h1 className="text-2xl font-bold">{t('app.title')}</h1>
        <p className="mt-2 break-keep text-muted-foreground">{t('app.description')}</p>
      </header>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(([key, icon]) => (
          <li key={key}>
            <Card className="h-full">
              <span aria-hidden="true" className="text-3xl">
                {icon}
              </span>
              <div className="mt-2 flex items-center gap-2">
                <h2 className="font-semibold">{t(`app.features.${key}.title`)}</h2>
                {key === 'meeting' && <Badge variant="solid">{t('soon')}</Badge>}
              </div>
              {/* 설명 속 모임 부분(친구찾기)만 아직 출시 전 */}
              {(key === 'friend' || key === 'notification') && (
                <Badge variant="solid" className="mt-1">
                  {t('soonFriend')}
                </Badge>
              )}
              <p className="mt-1 text-sm break-keep text-muted-foreground">
                {t(`app.features.${key}.description`)}
              </p>
            </Card>
          </li>
        ))}
      </ul>
      <Card className="flex flex-col items-center gap-2 text-center">
        <Badge variant="solid">{t('hero.badge')}</Badge>
        <h2 className="text-lg font-bold">{t('app.install.title')}</h2>
        <p className="text-sm break-keep text-muted-foreground">{t('app.install.description')}</p>
      </Card>
    </div>
  );
}
