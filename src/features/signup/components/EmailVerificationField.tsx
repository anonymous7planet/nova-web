/**
 * 회원가입 이메일 + 이메일 인증 (nova-api 가입 이메일 인증)
 *
 * 1. 이메일을 넣고 "인증번호 받기" → 메일로 숫자 6자리 (5분 유효, 60초 뒤 다시 받기)
 * 2. 번호를 넣고 "확인" → 서버가 확인증(`emailVerificationToken`)을 준다 → 폼 값에 넣는다
 * 3. 인증한 뒤 이메일을 바꾸면 확인증을 지우고 처음부터 다시 인증한다 (서버가 같은 이메일인지 검사)
 *
 * 오류는 칸 아래에 서버 문구로 보여 준다.
 * - 이미 가입한 이메일(`AUTH-409-01`)·다시 가입할 수 없는 이메일(`AUTH-403-01`) → 이메일 칸
 * - 번호 틀림(`AUTH-400-04`)·만료(`AUTH-400-05`) → 인증번호 칸
 * - 요청이 너무 잦음(`AUTH-429-01`) → 이메일 인증 칸
 * - 가입 마감(`AUTH-409-05`·`06`) → 이메일 인증 칸 + 가입 가능 여부를 다시 받는다 (마감이면 화면이 마감 안내로 바뀜)
 *
 * @example
 * // SignupForm 의 FormProvider 안에서
 * <EmailVerificationField />
 */
import { useState, type KeyboardEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useController, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { formatCountdown, useCountdown } from '@/shared/hooks/useCountdown';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { rules, VERIFICATION_CODE_RULE } from '@/shared/utils/validation';
import { SIGNUP_ERROR } from '../api/signupApi';
import { signupKeys, useRequestSignupEmailCode, useVerifySignupEmail } from '../hooks/useSignup';
import type { SignupFormValues } from '../model/schema';
import { TextField } from './fields';

const { LENGTH, VALID_SECONDS, RESEND_COOLDOWN_SECONDS } = VERIFICATION_CODE_RULE;
const codeSchema = rules.verificationCode();

/** 이메일 칸에 보여 줄 서버 오류 */
const EMAIL_ERRORS: readonly string[] = [
  SIGNUP_ERROR.EMAIL_ALREADY_EXISTS,
  SIGNUP_ERROR.REJOIN_NOT_ALLOWED,
];
/** 인증번호 칸에 보여 줄 서버 오류 */
const CODE_ERRORS: readonly string[] = [SIGNUP_ERROR.CODE_INVALID, SIGNUP_ERROR.CODE_EXPIRED];
/** 가입 마감 (정원·오늘 인원) */
const LIMIT_ERRORS: readonly string[] = [
  SIGNUP_ERROR.QUOTA_FULL,
  SIGNUP_ERROR.DAILY_LIMIT_EXCEEDED,
];

export function EmailVerificationField() {
  const { t } = useTranslation('auth');
  const { control, trigger, getValues, setValue, setError, clearErrors, formState } =
    useFormContext<SignupFormValues>();
  // 확인증은 입력칸이 없어 컨트롤러로 연결한다. ref 는 "인증번호 받기" 버튼에 붙여 오류 때 그곳으로 이동한다
  const { field } = useController({ control, name: 'emailVerificationToken' });
  const queryClient = useQueryClient();
  const requestCode = useRequestSignupEmailCode();
  const verify = useVerifySignupEmail();
  const validity = useCountdown();
  const cooldown = useCountdown();

  /** 인증번호를 보낸 이메일 (없으면 아직 안 보냄) */
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const verified = field.value !== '';

  /** 이메일을 바꾸면 처음부터 다시 인증 */
  const onEmailChange = (value: string) => {
    if (sentTo === null && !verified) return;
    if (value.trim() === sentTo) return;
    setSentTo(null);
    setCode('');
    setCodeError(null);
    validity.stop();
    cooldown.stop();
    if (verified) setValue('emailVerificationToken', '');
  };

  const sendCode = async () => {
    if (!(await trigger('email', { shouldFocus: true }))) return;
    const email = getValues('email').trim();
    try {
      await requestCode.mutateAsync(email);
    } catch (error) {
      if (isNovaApiError(error) && EMAIL_ERRORS.includes(error.code)) {
        setError('email', { message: error.message }, { shouldFocus: true });
      } else if (isNovaApiError(error) && error.code === SIGNUP_ERROR.TOO_MANY_REQUESTS) {
        setError('emailVerificationToken', { message: error.message });
      } else if (isNovaApiError(error) && LIMIT_ERRORS.includes(error.code)) {
        setError('emailVerificationToken', { message: error.message });
        void queryClient.invalidateQueries({ queryKey: signupKeys.availability });
      } else if (!applyServerViolations(error, setError)) {
        handleApiError(error);
      }
      return;
    }
    if (sentTo === email) toast.success(t('signup.emailVerification.resent'));
    setSentTo(email);
    setCode('');
    setCodeError(null);
    clearErrors('emailVerificationToken');
    validity.start(VALID_SECONDS);
    cooldown.start(RESEND_COOLDOWN_SECONDS);
  };

  const confirmCode = async () => {
    if (sentTo === null) return;
    const parsed = codeSchema.safeParse(code);
    if (!parsed.success) {
      setCodeError(parsed.error.issues[0]?.message ?? 'validation.verificationCode');
      return;
    }
    try {
      const { emailVerificationToken } = await verify.mutateAsync({
        email: sentTo,
        code: parsed.data,
      });
      setValue('emailVerificationToken', emailVerificationToken, { shouldValidate: true });
      setCodeError(null);
      validity.stop();
      cooldown.stop();
    } catch (error) {
      if (isNovaApiError(error) && CODE_ERRORS.includes(error.code)) {
        if (error.code === SIGNUP_ERROR.CODE_EXPIRED) validity.stop();
        setCodeError(error.message);
      } else if (isNovaApiError(error) && EMAIL_ERRORS.includes(error.code)) {
        setError('email', { message: error.message }, { shouldFocus: true });
      } else {
        handleApiError(error);
      }
    }
  };

  // 인증번호 칸에서 Enter 는 "다음 단계"가 아니라 "확인"
  const onCodeKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    void confirmCode();
  };

  return (
    <>
      <TextField
        name="email"
        type="email"
        autoComplete="email"
        required
        registerOptions={{ onChange: (event) => onEmailChange(String(event.target.value)) }}
      />

      <FormField
        label={t('signup.field.emailVerificationToken')}
        htmlFor="emailVerificationToken"
        error={formState.errors.emailVerificationToken?.message}
        required
      >
        {/* 라벨은 감싸는 div 를 가리킨다 (버튼에 붙이면 버튼 이름이 "이메일 인증"으로 바뀜, 본인인증 칸과 같은 방식) */}
        <div id="emailVerificationToken">
          {verified ? (
            <output className="block rounded-md bg-success/10 p-3 text-sm font-medium text-success">
              ✓ {t('signup.emailVerification.done')}
            </output>
          ) : (
            <div className="flex flex-col gap-3">
              <Button
                ref={field.ref}
                type="button"
                variant="outline"
                disabled={cooldown.isRunning}
                loading={requestCode.isPending}
                onClick={() => void sendCode()}
              >
                {sentTo === null
                  ? t('signup.emailVerification.request')
                  : cooldown.isRunning
                    ? t('signup.emailVerification.resendIn', { seconds: cooldown.remaining })
                    : t('signup.emailVerification.resend')}
              </Button>

              {sentTo !== null && (
                <>
                  <p className="text-sm break-all text-muted-foreground">
                    {t('signup.emailVerification.sent', { email: sentTo })}
                  </p>
                  <FormField
                    label={t('signup.emailVerification.code')}
                    htmlFor="emailCode"
                    error={codeError ?? undefined}
                  >
                    <div className="flex gap-2">
                      <Input
                        id="emailCode"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={LENGTH}
                        placeholder={t('signup.emailVerification.codePlaceholder')}
                        value={code}
                        invalid={codeError !== null}
                        aria-describedby="emailCode-timer"
                        onChange={(e) => setCode(e.target.value)}
                        onKeyDown={onCodeKeyDown}
                      />
                      <Button
                        type="button"
                        className="shrink-0"
                        loading={verify.isPending}
                        onClick={() => void confirmCode()}
                      >
                        {t('signup.emailVerification.confirm')}
                      </Button>
                    </div>
                    <p
                      id="emailCode-timer"
                      className={
                        validity.isRunning ? 'text-xs text-muted-foreground' : 'text-xs text-danger'
                      }
                    >
                      {validity.isRunning
                        ? t('signup.emailVerification.remaining', {
                            time: formatCountdown(validity.remaining),
                          })
                        : t('signup.emailVerification.expired')}
                    </p>
                  </FormField>
                </>
              )}
            </div>
          )}
        </div>
      </FormField>
    </>
  );
}
