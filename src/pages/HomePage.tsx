/**
 * 홈 화면 (`/`): Nova 서비스 소개(광고) 페이지
 *
 * 구성: 첫 화면(제목·가입 버튼) → 특징 4개 → 이용 순서 3단계 → 안내 문구
 * - 문구는 번역 파일 `shared/i18n/locales/{언어}/landing.json` (출시 전에 확정한다)
 * - 문구는 nova-api 의 실제 동작만 쓴다 (예: 가입 승인제는 서버 설정이 꺼져 있어 넣지 않는다)
 * - 빌드할 때 완성된 HTML 로 미리 만든다 (`src/prerender.tsx`). 그래서 이 화면은 그릴 때
 *   `window` 같은 브라우저 전용 값을 쓰지 않는다.
 */
import { useTranslation } from 'react-i18next';
import { env } from '@/shared/config/env';
import { Badge } from '@/shared/ui/Badge';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';

const FEATURES = [
  ['private', '🔒'],
  ['profile', '📷'],
  ['modes', '🤝'],
  ['safety', '🛡️'],
] as const;

const STEPS = ['join', 'intro', 'meet'] as const;

export default function HomePage() {
  const { t } = useTranslation('landing');

  return (
    <div className="flex flex-col gap-12">
      <section className="flex flex-col items-center gap-4 py-10 text-center">
        <Badge variant="solid">{t('hero.badge')}</Badge>
        <h1 className="text-3xl font-bold break-keep text-foreground sm:text-4xl">
          {t('hero.title')}
        </h1>
        <p className="max-w-xl break-keep text-muted-foreground">{t('hero.description')}</p>
        <SignupButton />
      </section>

      <section aria-labelledby="features-title">
        <h2 id="features-title" className="mb-4 text-center text-xl font-bold">
          {t('features.title')}
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {FEATURES.map(([key, icon]) => (
            <li key={key}>
              <Card className="h-full">
                <span aria-hidden="true" className="text-3xl">
                  {icon}
                </span>
                <h3 className="mt-2 font-semibold">{t(`features.${key}.title`)}</h3>
                <p className="mt-1 text-sm break-keep text-muted-foreground">
                  {t(`features.${key}.description`)}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="steps-title">
        <h2 id="steps-title" className="mb-4 text-center text-xl font-bold">
          {t('steps.title')}
        </h2>
        <ol className="flex flex-col gap-3">
          {STEPS.map((key, index) => (
            <li key={key}>
              <Card className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-primary font-bold text-primary-foreground"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-semibold">{t(`steps.${key}.title`)}</h3>
                  <p className="text-sm break-keep text-muted-foreground">
                    {t(`steps.${key}.description`)}
                  </p>
                </div>
              </Card>
            </li>
          ))}
        </ol>
      </section>

      <p className="text-center text-sm break-keep text-muted-foreground">{t('notice')}</p>
    </div>
  );
}

/** 가입 주소(`VITE_SIGNUP_URL`)가 있으면 가입 링크, 없으면 '곧 만나요' */
function SignupButton() {
  const { t } = useTranslation('landing');

  if (!env.signupUrl) {
    return <p className="font-semibold text-primary">{t('cta.comingSoon')}</p>;
  }
  return (
    <a href={env.signupUrl} className={buttonVariants({ size: 'lg' })}>
      {t('cta.signup')}
    </a>
  );
}
