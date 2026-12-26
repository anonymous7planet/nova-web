/**
 * 만남 방식 (`/how`): 가입, 친구찾기(모임)·소개팅/맞선 순서, 안전 장치.
 * 문구의 근거: nova-api 코드와 `docs/planning/friend-mode.md` 의 결정 사항((제안) 표시는 쓰지 않는다).
 * ⚠️ 친구찾기(모임)는 아직 구현 전이다. 기획이 바뀌면 여기 문구도 고친다.
 */
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Badge } from '@/shared/ui/Badge';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';
import { StepList } from '@/shared/ui/StepList';

const FLOWS = [
  ['friend', ['find', 'join', 'request']],
  ['dating', ['on', 'preference', 'daily', 'request', 'chat']],
] as const;
const SAFETY = ['private', 'once', 'meeting', 'block', 'age'] as const;

export default function HowPage() {
  const { t } = useTranslation('landing');

  return (
    <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[1fr_2fr] lg:items-start lg:gap-12 lg:py-8">
      <header>
        <h1 className="text-2xl font-bold">{t('how.title')}</h1>
        <p className="mt-2 break-keep text-muted-foreground">{t('how.description')}</p>
      </header>
      <div className="flex flex-col gap-8">
        <Card title={t('how.join.title')}>
          <p className="text-sm break-keep">{t('how.join.description')}</p>
        </Card>
        {FLOWS.map(([flow, steps]) => (
          <section key={flow} aria-labelledby={`flow-${flow}`}>
            <div className="mb-3 flex items-center gap-2">
              <h2 id={`flow-${flow}`} className="text-lg font-bold">
                {t(`how.${flow}.title`)}
              </h2>
              {/* 친구찾기(모임)는 아직 출시 전 기능 */}
              {flow === 'friend' && <Badge variant="solid">{t('soon')}</Badge>}
            </div>
            <StepList
              steps={steps.map((key) => ({
                title: t(`how.${flow}.${key}.title` as 'how.title'),
                description: t(`how.${flow}.${key}.description` as 'how.title'),
              }))}
            />
          </section>
        ))}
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
