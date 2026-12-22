/**
 * 비밀번호 찾기 폼: 가입한 이메일로 재설정 안내 메일을 요청한다
 *
 * 보내면 `onSent` 를 부른다. 화면은 가입 여부와 상관없이 같은 안내를 보여 줘야 한다
 * (가입된 이메일인지 알려 주면 다른 사람이 가입 여부를 알아낼 수 있다).
 *
 * @example
 * <ResetPasswordForm onSent={(email) => setSentTo(email)} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { useRequestPasswordReset } from '../hooks/useRecovery';
import { resetPasswordSchema, type ResetPasswordFormValues } from '../model/schema';

export interface ResetPasswordFormProps {
  /** 기본으로 채울 이메일 (예: 저장된 이메일) */
  defaultEmail?: string;
  onSent: (email: string) => void;
}

export function ResetPasswordForm({ defaultEmail = '', onSent }: ResetPasswordFormProps) {
  const { t } = useTranslation('auth');
  const request = useRequestPasswordReset();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: defaultEmail },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await request.mutateAsync(values);
      onSent(values.email.trim());
    } catch (error) {
      if (!applyServerViolations(error, setError)) handleApiError(error);
    }
  });

  return (
    <form noValidate onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
      <FormField
        label={t('resetPassword.email')}
        htmlFor="email"
        error={errors.email?.message}
        required
      >
        <Input
          id="email"
          type="email"
          autoComplete="username"
          invalid={!!errors.email}
          {...register('email')}
        />
      </FormField>
      <Button type="submit" fullWidth loading={request.isPending}>
        {t('resetPassword.submit')}
      </Button>
    </form>
  );
}
