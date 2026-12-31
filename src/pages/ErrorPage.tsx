/**
 * 오류 화면 (`/error`)
 *
 * 서버 오류의 displayType 이 PAGE 일 때 이동한다. 전달받은 문구와 문의 번호(traceId)를 보여 준다.
 * 화면 코드를 받지 못했을 때는 라우터의 errorElement 로도 쓴다 (`app/router.tsx`).
 *
 * "다시 시도"는 `onRetry` 가 있으면 그것을 부르고, 없으면 이전 화면으로 돌아간다.
 * 이전 화면이 없으면(주소로 바로 들어옴) 버튼을 숨긴다.
 *
 * @example <ErrorPage onRetry={() => window.location.reload()} />
 */
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router';
import { useCopyToClipboard } from '@/shared/hooks/useCopyToClipboard';
import type { AppEventMap } from '@/shared/lib/eventBus';
import { Button } from '@/shared/ui/Button';
import { buttonVariants } from '@/shared/ui/buttonVariants';

export default function ErrorPage({ onRetry }: { onRetry?: () => void }) {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state ?? {}) as Partial<AppEventMap['error:page']>;
  const retry = onRetry ?? (location.key === 'default' ? undefined : () => void navigate(-1));
  const { copy, copied } = useCopyToClipboard();

  return (
    <section className="mt-16 flex flex-col items-center gap-4 text-center">
      <h1 className="text-xl font-semibold">{t('error.title')}</h1>
      <p className="text-muted-foreground">{state.message ?? t('error.unknown')}</p>
      {state.traceId && (
        <Button variant="ghost" size="sm" onClick={() => void copy(state.traceId ?? '')}>
          {t('error.traceId', { traceId: state.traceId })} {copied ? '✓' : ''}
        </Button>
      )}
      <div className="flex flex-wrap justify-center gap-2">
        {retry && <Button onClick={retry}>{t('button.retry')}</Button>}
        <Link to="/" className={buttonVariants({ variant: retry ? 'outline' : 'primary' })}>
          {t('button.goHome')}
        </Link>
      </div>
    </section>
  );
}
