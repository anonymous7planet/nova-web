/**
 * 회원가입 단계 표시 (① 계정 정보 — ② 프로필 — ③ 약관 동의)
 *
 * 지금 단계에는 `aria-current="step"` 이 붙어 화면 낭독기도 위치를 알 수 있다.
 */
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/utils/cn';
import { SIGNUP_STEPS } from '../model/schema';

export function StepIndicator({ current }: { current: number }) {
  const { t } = useTranslation('auth');

  return (
    <div>
      <p className="text-sm text-muted-foreground">
        {t('signup.stepProgress', { current: current + 1, total: SIGNUP_STEPS.length })}
      </p>
      <ol className="mt-2 grid grid-cols-3 gap-2">
        {SIGNUP_STEPS.map((step, index) => {
          const state = index < current ? 'done' : index === current ? 'current' : 'todo';
          return (
            <li
              key={step.key}
              aria-current={state === 'current' ? 'step' : undefined}
              className={cn(
                'border-t-4 pt-1 text-sm',
                state === 'todo' ? 'border-border text-muted-foreground' : 'border-primary',
                state === 'current' && 'font-semibold text-foreground',
                state === 'done' && 'text-muted-foreground',
              )}
            >
              {index + 1}. {t(`signup.steps.${step.key}`)}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
