/**
 * 회원 탈퇴 폼 (nova-api `POST /members/me/withdraw`)
 *
 * 비밀번호를 다시 확인하고, 확인 창에서 한 번 더 묻는다. 사유는 선택(200자까지).
 * 비밀번호가 틀리면(`AUTH-400-06`) 비밀번호 칸에 오류를 보여 준다.
 *
 * @example
 * <WithdrawForm onSuccess={() => navigate('/login', { replace: true })} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { Button } from '@/shared/ui/Button';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { FormField } from '@/shared/ui/FormField';
import { PasswordInput } from '@/shared/ui/PasswordInput';
import { Textarea } from '@/shared/ui/Textarea';
import { ACCOUNT_ERROR } from '../api/accountApi';
import { useWithdraw } from '../hooks/useAccount';
import { WITHDRAW_REASON_MAX, withdrawSchema, type WithdrawFormValues } from '../model/schema';

export interface WithdrawFormProps {
  /** 탈퇴가 끝났을 때 (로그인 정보는 이미 지워진 상태) */
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function WithdrawForm({ onSuccess, onCancel }: WithdrawFormProps) {
  const { t } = useTranslation();
  const withdraw = useWithdraw();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<WithdrawFormValues>({
    resolver: zodResolver(withdrawSchema),
    defaultValues: { password: '', reason: '' },
  });

  const submit = handleSubmit(async (values) => {
    const confirmed = await dialog.confirm({
      title: t('account.withdraw.confirmTitle'),
      message: t('account.withdraw.confirmMessage'),
    });
    if (!confirmed) return;
    try {
      await withdraw.mutateAsync(values);
      onSuccess?.();
    } catch (error) {
      if (isNovaApiError(error) && error.code === ACCOUNT_ERROR.CURRENT_PASSWORD_MISMATCH) {
        setError('password', { message: error.message }, { shouldFocus: true });
      } else if (!applyServerViolations(error, setError)) {
        handleApiError(error);
      }
    }
  });

  return (
    <form noValidate onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
      <FormField
        label={t('account.withdraw.password')}
        htmlFor="password"
        error={errors.password?.message}
        required
      >
        <PasswordInput
          id="password"
          autoComplete="current-password"
          invalid={!!errors.password}
          {...register('password')}
        />
      </FormField>
      <FormField
        label={t('account.withdraw.reason')}
        htmlFor="reason"
        error={errors.reason?.message}
      >
        <Textarea
          id="reason"
          rows={3}
          maxLength={WITHDRAW_REASON_MAX}
          placeholder={t('account.withdraw.reasonPlaceholder')}
          invalid={!!errors.reason}
          {...register('reason')}
        />
      </FormField>
      <div className="flex gap-2">
        {onCancel && (
          <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
            {t('button.cancel')}
          </Button>
        )}
        <Button type="submit" variant="danger" className="flex-1" loading={withdraw.isPending}>
          {t('account.withdraw.submit')}
        </Button>
      </div>
    </form>
  );
}
