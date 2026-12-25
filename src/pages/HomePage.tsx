/**
 * 홈 화면 (`/`)
 *
 * Nova 광고(서비스 소개) 페이지가 들어갈 자리. 지금은 제목과 한 줄 안내만 보여 준다.
 */
import { useTranslation } from 'react-i18next';
import { env } from '@/shared/config/env';

export default function HomePage() {
  const { t } = useTranslation();

  return (
    <section className="flex flex-col items-center gap-3 py-16 text-center">
      <h1 className="text-3xl font-bold text-primary">{env.appName}</h1>
      <p className="text-muted-foreground">{t('home.comingSoon')}</p>
    </section>
  );
}
