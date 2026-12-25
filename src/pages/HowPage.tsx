/**
 * 만남 방식 (`/how`): 가입부터 대화까지의 순서와 안전 장치.
 * 문구는 nova-api 의 실제 동작만 쓴다 (하루 최대 3명 소개, 요청은 한 번·7일 등).
 */
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';
import { StepList } from '@/shared/ui/StepList';

const STEPS = ['profile', 'preference', 'daily', 'request', 'chat'] as const;
const SAFETY = ['private', 'once', 'block', 'age'] as const;

export default function HowPage() {
  const { t } = useTranslation('landing');

  return (
    <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[1fr_2fr] lg:items-start lg:gap-12 lg:py-8">
      <header>
        <h1 className="text-2xl font-bold">{t('how.title')}</h1>
        <p className="mt-2 break-keep text-muted-foreground">{t('how.description')}</p>
      </header>
      <div className="flex flex-col gap-8">
        <StepList
          steps={STEPS.map((key) => ({
            title: t(`how.steps.${key}.title`),
            description: t(`how.steps.${key}.description`),
          }))}
        />
        <Card title={t('how.safety.title')}>
          <ul className="list-disc pl-5 text-sm break-keep">
            {SAFETY.map((key) => (
              <li key={key} className="mt-1">
                {t(`how.safety.${key}`)}
              </li>
            ))}
          </ul>
        </Card>
        <Link
          to="/faq"
          className={buttonVariants({ variant: 'outline', className: 'self-center' })}
        >
          {t('how.faq')}
        </Link>
      </div>
    </div>
  );
}
