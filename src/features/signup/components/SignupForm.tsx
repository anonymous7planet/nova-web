/**
 * 회원가입 폼 (6단계)
 *
 * ① 계정·연락처 → ② 기본 프로필 → ③ 학력·직업 → ④ 생활·가족 → ⑤ 관심사·자기소개 → ⑥ 약관 동의
 *
 * - 폼은 하나(`useForm`)이고 단계마다 보이는 칸만 바뀐다. 이전 단계 값은 그대로 남는다.
 * - "다음" 을 누르면 지금 단계 칸만 검사한다 (`trigger`).
 * - 서버가 입력 오류(violations)를 보내면 그 칸이 있는 단계로 이동해 오류를 보여 준다.
 * - 그 밖의 오류(이메일 중복 등)는 공통 오류 처리기가 경고창으로 보여 준다.
 *
 * @example
 * <SignupForm onSuccess={(response) => signInWith(response)} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { LoginResponse } from '@/features/auth';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { Button } from '@/shared/ui/Button';
import { useSignup } from '../hooks/useSignup';
import {
  findStepIndex,
  SIGNUP_DEFAULT_VALUES,
  SIGNUP_STEPS,
  signupSchema,
  toSignupField,
  type SignupField,
  type SignupFormValues,
} from '../model/schema';
import { AccountStep } from './AccountStep';
import { AgreementStep } from './AgreementStep';
import { BasicStep } from './BasicStep';
import { CareerStep } from './CareerStep';
import { IntroStep } from './IntroStep';
import { LifeStep } from './LifeStep';
import { StepIndicator } from './StepIndicator';

const LAST_STEP = SIGNUP_STEPS.length - 1;

export interface SignupFormProps {
  /** 가입 성공. 서버는 가입과 동시에 로그인 응답(토큰 포함)을 준다 */
  onSuccess?: (response: LoginResponse) => void;
}

export function SignupForm({ onSuccess }: SignupFormProps) {
  const { t } = useTranslation('auth');
  const signup = useSignup();
  const [step, setStep] = useState(0);
  const topRef = useRef<HTMLDivElement>(null);
  const methods = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: SIGNUP_DEFAULT_VALUES,
  });
  const { trigger, handleSubmit, setError, setFocus, getFieldState } = methods;

  // 단계가 바뀌면 화면 맨 위로, 그 단계에 오류 칸이 있으면 첫 오류 칸으로 이동한다
  useEffect(() => {
    topRef.current?.scrollIntoView?.({ block: 'start' });
    const fields: readonly SignupField[] = SIGNUP_STEPS[step]?.fields ?? [];
    const firstError = fields.find((field) => getFieldState(field).error);
    if (firstError) setFocus(firstError);
  }, [step, getFieldState, setFocus]);

  const goNext = async () => {
    const valid = await trigger([...(SIGNUP_STEPS[step]?.fields ?? [])], { shouldFocus: true });
    if (valid) setStep((current) => Math.min(current + 1, LAST_STEP));
  };

  const submit = handleSubmit(
    async (values) => {
      // mutate 의 onSuccess 는 화면이 바뀌면 불리지 않으므로 mutateAsync 를 쓴다
      let response: LoginResponse;
      try {
        response = await signup.mutateAsync(values);
      } catch (error) {
        const applied = applyServerViolations(error, setError, {
          mapField: toSignupField,
          shouldFocus: false,
        });
        if (!applied) {
          handleApiError(error);
          return;
        }
        // 첫 번째 오류 칸이 있는 단계로 이동 (포커스는 useEffect 가 한다)
        const first = isNovaApiError(error) ? error.violations[0] : undefined;
        const stepIndex = first ? findStepIndex(toSignupField(first.field)) : -1;
        if (stepIndex >= 0) setStep(stepIndex);
        return;
      }
      onSuccess?.(response);
    },
    // 앞 단계에 오류가 남아 있으면 그 단계로 돌아간다
    (errors) => {
      const firstField = Object.keys(errors)[0] as SignupField | undefined;
      const stepIndex = firstField ? findStepIndex(firstField) : -1;
      if (stepIndex >= 0 && stepIndex !== step) setStep(stepIndex);
    },
  );

  // 입력칸에서 Enter 를 누르면 마지막 단계에서만 제출하고, 그 전에는 "다음" 처럼 동작한다
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step === LAST_STEP) void submit(event);
    else void goNext();
  };

  return (
    <FormProvider {...methods}>
      <div ref={topRef} className="scroll-mt-20">
        <StepIndicator current={step} />
      </div>
      <form onSubmit={onSubmit} noValidate className="mt-6 flex flex-col gap-6">
        {step === 0 && <AccountStep />}
        {step === 1 && <BasicStep />}
        {step === 2 && <CareerStep />}
        {step === 3 && <LifeStep />}
        {step === 4 && <IntroStep />}
        {step === 5 && <AgreementStep />}

        <div className="flex gap-2">
          {step > 0 && (
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              disabled={signup.isPending}
              onClick={() => setStep((current) => current - 1)}
            >
              {t('signup.button.prev')}
            </Button>
          )}
          {step < LAST_STEP ? (
            <Button type="submit" className="flex-1">
              {t('signup.button.next')}
            </Button>
          ) : (
            <Button type="submit" className="flex-1" loading={signup.isPending}>
              {signup.isPending ? t('signup.button.submitting') : t('signup.button.submit')}
            </Button>
          )}
        </div>
      </form>
    </FormProvider>
  );
}
