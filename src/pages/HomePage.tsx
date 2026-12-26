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
import { Link } from 'react-router';
import { env } from '@/shared/config/env';
import { Badge } from '@/shared/ui/Badge';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';
import { StepList } from '@/shared/ui/StepList';

const FEATURES = [
  ['private', '🔒'],
  ['profile', '📷'],
  ['modes', '🤝'],
  ['safety', '🛡️'],
] as const;

const STEPS = ['join', 'intro', 'meet'] as const;

/** 화면 양 끝까지 색이 차는 띠 배경 (본문 폭은 그대로) */
const BAND =
  'bg-muted py-10 shadow-[0_0_0_100vmax_var(--color-muted)] [clip-path:inset(0_-100vmax)]';

export default function HomePage() {
  const { t } = useTranslation('landing');

  return (
    <div className="flex flex-col gap-12 lg:gap-20">
      <section className="py-10 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12 lg:py-16">
        <div className="flex flex-col items-center gap-4 text-center lg:items-start lg:text-left">
          <Badge variant="solid">{t('hero.badge')}</Badge>
          <h1 className="text-3xl font-bold break-keep text-foreground sm:text-4xl lg:text-5xl lg:leading-tight">
            {t('hero.title')}
          </h1>
          <p className="max-w-xl break-keep text-muted-foreground lg:text-lg">
            {t('hero.description')}
          </p>
          <SignupButton />
        </div>
        {/* 앱 화면기획서의 캡처(예시 데이터). 실제 기기 화면을 받으면 public/app-home.webp 를 바꾼다 */}
        <figure className="mt-10 flex flex-col items-center gap-2 lg:mt-0">
          <img
            src="/app-home.webp"
            alt={t('hero.screenAlt')}
            width={480}
            height={1039}
            className="h-auto w-52 rounded-[2rem] border-8 border-border lg:w-60"
          />
          <figcaption className="text-xs text-muted-foreground">{t('hero.screenNote')}</figcaption>
        </figure>
      </section>

      <section aria-labelledby="features-title" className={BAND}>
        <h2 id="features-title" className="mb-4 text-center text-xl font-bold">
          {t('features.title')}
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(([key, icon]) => (
            <li key={key}>
              <Card className="h-full">
                <span aria-hidden="true" className="text-3xl">
                  {icon}
                </span>
                <h3 className="mt-2 font-semibold">{t(`features.${key}.title`)}</h3>
                {/* 친구찾기(모임)는 아직 출시 전 기능 */}
                {key === 'modes' && (
                  <Badge variant="solid" className="mt-1">
                    {t('soonFriend')}
                  </Badge>
                )}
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
        <StepList
          direction="horizontal"
          steps={STEPS.map((key) => ({
            title: t(`steps.${key}.title`),
            description: t(`steps.${key}.description`),
            badge: key === 'intro' ? t('soonFriend') : undefined,
          }))}
        />
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Link to="/how" className={buttonVariants({ variant: 'outline' })}>
            {t('steps.more')}
          </Link>
          <Link to="/app" className={buttonVariants({ variant: 'outline' })}>
            {t('steps.app')}
          </Link>
        </div>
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
