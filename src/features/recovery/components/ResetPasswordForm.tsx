/**
 * 비밀번호 찾기 ② 인증번호 + 새 비밀번호 입력
 *
 * - 인증번호 남은 시간(5분)을 보여 주고, 60초가 지나면 "다시 받기"를 켠다 (서버 규칙과 같음).
 * - 오류는 알맞은 칸 아래에 서버 문구로 보여 준다.
 *   번호 틀림(`AUTH-400-04`)·만료(`AUTH-400-05`) → 인증번호 칸, 예전과 같은 비밀번호(`AUTH-400-07`) → 새 비밀번호 칸
 * - 성공하면 `onDone` 을 부른다. 서버가 모든 기기를 로그아웃시키므로 로그인 화면으로 보내면 된다.
 *
 * @example
 * <ResetPasswordForm email="hong@nova.com" onDone={goLogin} onChangeEmail={() => setEmail(null)} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { formatCountdown, useCountdown } from '@/shared/hooks/useCountdown';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { PasswordInput } from '@/shared/ui/PasswordInput';
import { PASSWORD_RESET_RULE, RECOVERY_ERROR } from '../api/recoveryApi';
import { useRequestResetCode, useResetPassword } from '../hooks/useRecovery';
import { resetPasswordSchema, type ResetPasswordFormValues } from '../model/schema';

export interface ResetPasswordFormProps {
  /** 인증번호를 받은 이메일 */
  email: string;
  /** 비밀번호를 바꾼 뒤 */
  onDone: () => void;
  /** "이메일 다시 입력"을 눌렀을 때 */
  onChangeEmail: () => void;
}

const { CODE_LENGTH, CODE_VALID_SECONDS, RESEND_COOLDOWN_SECONDS } = PASSWORD_RESET_RULE;

export function ResetPasswordForm({ email, onDone, onChangeEmail }: ResetPasswordFormProps) {
  const { t } = useTranslation('auth');
  const reset = useResetPassword();
  const resend = useRequestResetCode();
  const validity = useCountdown(CODE_VALID_SECONDS);
  const cooldown = useCountdown(RESEND_COOLDOWN_SECONDS);
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { code: '', newPassword: '', newPasswordConfirm: '' },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await reset.mutateAsync({ email, values });
      onDone();
    } catch (error) {
      const code = isNovaApiError(error) ? error.code : undefined;
      if (
        isNovaApiError(error) &&
        (code === RECOVERY_ERROR.CODE_INVALID || code === RECOVERY_ERROR.CODE_EXPIRED)
      ) {
        if (code === RECOVERY_ERROR.CODE_EXPIRED) validity.stop();
        setError('code', { message: error.message }, { shouldFocus: true });
      } else if (isNovaApiError(error) && code === RECOVERY_ERROR.SAME_AS_OLD_PASSWORD) {
        setError('newPassword', { message: error.message }, { shouldFocus: true });
      } else if (!applyServerViolations(error, setError)) {
        handleApiError(error);
      }
    }
  });

  const resendCode = async () => {
    try {
      await resend.mutateAsync({ email });
      validity.start(CODE_VALID_SECONDS);
      cooldown.start(RESEND_COOLDOWN_SECONDS);
      setValue('code', '');
      clearErrors('code');
      toast.success(t('resetPassword.resent'));
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <form noValidate onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
      <div className="rounded-lg bg-muted p-3 text-sm">
        <p className="font-semibold break-all">{email}</p>
        <p className="mt-1 text-muted-foreground">{t('resetPassword.sent')}</p>
      </div>

      <FormField
        label={t('resetPassword.code')}
        htmlFor="code"
        error={errors.code?.message}
        required
      >
        <Input
          id="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={CODE_LENGTH}
          placeholder={t('resetPassword.codePlaceholder')}
          invalid={!!errors.code}
          aria-describedby="code-timer"
          {...register('code')}
        />
        <div className="flex items-center justify-between gap-2">
          {/* 남은 시간은 화면 읽기 프로그램이 1초마다 읽지 않도록 aria-live 를 두지 않는다 */}
          <p
            id="code-timer"
            className={validity.isRunning ? 'text-xs text-muted-foreground' : 'text-xs text-danger'}
          >
            {validity.isRunning
              ? t('resetPassword.remaining', { time: formatCountdown(validity.remaining) })
              : t('resetPassword.expired')}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={cooldown.isRunning}
            loading={resend.isPending}
            onClick={() => void resendCode()}
          >
            {cooldown.isRunning
              ? t('resetPassword.resendIn', { seconds: cooldown.remaining })
              : t('resetPassword.resend')}
          </Button>
        </div>
      </FormField>

      {(['newPassword', 'newPasswordConfirm'] as const).map((name) => (
        <FormField
          key={name}
          label={t(`resetPassword.${name}`)}
          htmlFor={name}
          error={errors[name]?.message}
          required
        >
          <PasswordInput
            id={name}
            autoComplete="new-password"
            invalid={!!errors[name]}
            aria-describedby={name === 'newPassword' ? 'newPassword-hint' : undefined}
            {...register(name)}
          />
          {name === 'newPassword' && (
            <p id="newPassword-hint" className="text-xs text-muted-foreground">
              {t('resetPassword.passwordHint')}
            </p>
          )}
        </FormField>
      ))}

      <p className="text-sm text-muted-foreground">{t('resetPassword.notice')}</p>
      <Button type="submit" fullWidth loading={reset.isPending}>
        {t('resetPassword.save')}
      </Button>
      <Button type="button" variant="ghost" fullWidth onClick={onChangeEmail}>
        {t('resetPassword.changeEmail')}
      </Button>
    </form>
  );
}
