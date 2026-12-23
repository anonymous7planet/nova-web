/**
 * 비밀번호 변경 폼 (nova-api `PUT /members/me/password`)
 *
 * - 성공하면 새 토큰으로 바꿔 이 기기는 로그인이 이어지고, 다른 기기는 로그아웃된다.
 * - 지금 비밀번호가 틀리면(`AUTH-400-06`) 그 칸에, 같은 비밀번호면(`AUTH-400-07`) 새 비밀번호 칸에 오류를 보여 준다.
 *
 * @example
 * <PasswordChangeForm onSuccess={() => navigate('/me')} onCancel={() => navigate(-1)} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { PasswordInput } from '@/shared/ui/PasswordInput';
import { ACCOUNT_ERROR } from '../api/accountApi';
import { useChangePassword } from '../hooks/useAccount';
import { passwordChangeSchema, type PasswordChangeFormValues } from '../model/schema';

export interface PasswordChangeFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

const FIELDS = ['currentPassword', 'newPassword', 'newPasswordConfirm'] as const;

export function PasswordChangeForm({ onSuccess, onCancel }: PasswordChangeFormProps) {
  const { t } = useTranslation();
  const change = useChangePassword();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<PasswordChangeFormValues>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { currentPassword: '', newPassword: '', newPasswordConfirm: '' },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await change.mutateAsync(values);
      onSuccess?.();
    } catch (error) {
      if (isNovaApiError(error) && error.code === ACCOUNT_ERROR.CURRENT_PASSWORD_MISMATCH) {
        setError('currentPassword', { message: error.message }, { shouldFocus: true });
      } else if (isNovaApiError(error) && error.code === ACCOUNT_ERROR.SAME_AS_OLD_PASSWORD) {
        setError('newPassword', { message: error.message }, { shouldFocus: true });
      } else if (!applyServerViolations(error, setError)) {
        handleApiError(error);
      }
    }
  });

  return (
    <form noValidate onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
      {FIELDS.map((name) => (
        <FormField
          key={name}
          label={t(`account.password.${name}`)}
          htmlFor={name}
          error={errors[name]?.message}
          required
        >
          <PasswordInput
            id={name}
            autoComplete={name === 'currentPassword' ? 'current-password' : 'new-password'}
            invalid={!!errors[name]}
            aria-describedby={name === 'newPassword' ? 'newPassword-hint' : undefined}
            {...register(name)}
          />
          {name === 'newPassword' && (
            <p id="newPassword-hint" className="text-xs text-muted-foreground">
              {t('account.password.hint')}
            </p>
          )}
        </FormField>
      ))}
      <p className="text-sm text-muted-foreground">{t('account.password.notice')}</p>
      <div className="flex gap-2">
        {onCancel && (
          <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
            {t('button.cancel')}
          </Button>
        )}
        <Button type="submit" className="flex-1" loading={change.isPending}>
          {t('account.password.submit')}
        </Button>
      </div>
    </form>
  );
}
