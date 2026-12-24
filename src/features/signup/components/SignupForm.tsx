/**
 * 회원가입 폼 (7단계)
 *
 * ① 계정·연락처 → ② 기본 프로필 → ③ 학력·직업 → ④ 생활·가족 → ⑤ 관심사·자기소개
 * → ⑥ 프로필 사진 → ⑦ 약관 동의
 *
 * 가입하기를 누르면 두 번 요청한다. 사진 API 는 다른 곳에서도 쓰는 공통 API 라서 가입 API 와 나뉘어 있다.
 * 1. `POST /signup` → 로그인 응답(토큰)을 받으면 `onSignedUp` 으로 로그인시킨다.
 * 2. `PUT /members/me/profile-images` 로 고른 사진을 올린다 → `onComplete`.
 *    사진만 실패하면(계정은 이미 생김) 이 화면에 남아 고른 사진으로 "다시 올리기" 를 보여 준다.
 *
 * - 폼은 하나(`useForm`)이고 단계마다 보이는 칸만 바뀐다. 이전 단계 값은 그대로 남는다.
 * - "다음" 을 누르면 지금 단계 칸만 검사한다 (`trigger`).
 * - 서버가 입력 오류(violations)를 보내면 그 칸이 있는 단계로 이동해 오류를 보여 준다.
 * - 그 밖의 오류(이메일 중복 등)는 공통 오류 처리기가 경고창으로 보여 준다.
 *
 * @example
 * <SignupForm onSignedUp={signInWithResponse} onComplete={() => navigate('/')} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { LoginResponse } from '@/features/auth';
import {
  ProfileImagePicker,
  useUploadProfileImages,
  validateProfileImages,
} from '@/features/photo';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { Button } from '@/shared/ui/Button';
import { SIGNUP_ERROR } from '../api/signupApi';
import { signupKeys, useSignup } from '../hooks/useSignup';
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
import { PhotoStep } from './PhotoStep';
import { StepIndicator } from './StepIndicator';

const LAST_STEP = SIGNUP_STEPS.length - 1;

export interface SignupFormProps {
  /** 가입 성공 (사진 올리기 전). 서버는 가입과 동시에 로그인 응답(토큰 포함)을 준다. 여기서 로그인시켜야 사진을 올릴 수 있다 */
  onSignedUp?: (response: LoginResponse) => void;
  /** 가입과 사진 올리기가 모두 끝남 */
  onComplete?: () => void;
}

export function SignupForm({ onSignedUp, onComplete }: SignupFormProps) {
  const { t } = useTranslation('auth');
  const signup = useSignup();
  const queryClient = useQueryClient();
  const upload = useUploadProfileImages();
  const [step, setStep] = useState(0);
  // 가입은 됐는데 사진 올리기가 실패한 경우, 다시 올릴 사진
  const [retryPhotos, setRetryPhotos] = useState<File[] | null>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const methods = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: SIGNUP_DEFAULT_VALUES,
  });
  const { trigger, handleSubmit, setError, setFocus, setValue, getFieldState } = methods;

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
        // 확인증이 없거나 만료됨(1시간) → ① 단계로 돌아가 다시 인증
        if (isNovaApiError(error) && error.code === SIGNUP_ERROR.EMAIL_NOT_VERIFIED) {
          setValue('emailVerificationToken', '');
          setError('emailVerificationToken', { message: error.message });
          setStep(0);
          return;
        }
        // 고른 성별의 정원이 참 → ② 단계 성별 칸에 알리고, 가입 가능 여부를 다시 받아 그 성별을 막는다
        if (isNovaApiError(error) && error.code === SIGNUP_ERROR.QUOTA_FULL) {
          void queryClient.invalidateQueries({ queryKey: signupKeys.availability });
          setStep(1);
          setError('gender', { message: error.message });
          return;
        }
        // 오늘 인원이 참 → 서버 문구로 경고창 + 다시 받기 (가입 화면이 마감 안내로 바뀜)
        if (isNovaApiError(error) && error.code === SIGNUP_ERROR.DAILY_LIMIT_EXCEEDED) {
          void queryClient.invalidateQueries({ queryKey: signupKeys.availability });
          handleApiError(error);
          return;
        }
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
      onSignedUp?.(response);
      await uploadPhotos(values.photos);
    },
    // 앞 단계에 오류가 남아 있으면 그 단계로 돌아간다
    (errors) => {
      const firstField = Object.keys(errors)[0] as SignupField | undefined;
      const stepIndex = firstField ? findStepIndex(firstField) : -1;
      if (stepIndex >= 0 && stepIndex !== step) setStep(stepIndex);
    },
  );

  // 사진 올리기 (가입 직후, 또는 실패 후 다시 올리기). 오류 문구는 공통 처리기가 보여 준다
  const uploadPhotos = async (photos: File[]) => {
    try {
      await upload.mutateAsync(photos);
    } catch {
      setRetryPhotos(photos);
      return;
    }
    setRetryPhotos(null);
    onComplete?.();
  };

  if (retryPhotos) {
    const photoError = validateProfileImages(retryPhotos);
    return (
      <div className="flex flex-col gap-4">
        <p role="alert" className="rounded-md bg-primary/10 p-3 text-sm text-primary">
          {t('signup.photoFailed')}
        </p>
        <ProfileImagePicker files={retryPhotos} onChange={setRetryPhotos} error={photoError} />
        <Button
          fullWidth
          loading={upload.isPending}
          disabled={photoError !== null}
          onClick={() => void uploadPhotos(retryPhotos)}
        >
          {t('signup.button.retryPhoto')}
        </Button>
      </div>
    );
  }

  const busy = signup.isPending || upload.isPending;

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
        {step === 5 && <PhotoStep />}
        {step === 6 && <AgreementStep />}

        <div className="flex gap-2">
          {step > 0 && (
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              disabled={busy}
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
            <Button type="submit" className="flex-1" loading={busy}>
              {busy ? t('signup.button.submitting') : t('signup.button.submit')}
            </Button>
          )}
        </div>
      </form>
    </FormProvider>
  );
}
