/**
 * 비밀번호 찾기 ① 이메일 입력 → 인증번호 받기
 *
 * 보내면 `onSent(이메일)` 을 부른다. 가입하지 않은 이메일이어도 서버는 같은 성공 응답을 준다
 * (가입 여부를 알려 주면 다른 사람이 가입 여부를 알아낼 수 있다).
 * 너무 자주 요청하면(`AUTH-429-01`) 이메일 칸 아래에 서버 문구를 보여 준다.
 *
 * @example
 * <ResetCodeRequestForm defaultEmail={saved} onSent={(email) => setEmail(email)} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { RECOVERY_ERROR } from '../api/recoveryApi';
import { useRequestResetCode } from '../hooks/useRecovery';
import { resetCodeRequestSchema, type ResetCodeRequestFormValues } from '../model/schema';

export interface ResetCodeRequestFormProps {
  /** 기본으로 채울 이메일 (예: 저장된 이메일) */
  defaultEmail?: string;
  onSent: (email: string) => void;
}

export function ResetCodeRequestForm({ defaultEmail = '', onSent }: ResetCodeRequestFormProps) {
  const { t } = useTranslation('auth');
  const request = useRequestResetCode();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ResetCodeRequestFormValues>({
    resolver: zodResolver(resetCodeRequestSchema),
    defaultValues: { email: defaultEmail },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await request.mutateAsync(values);
      onSent(values.email.trim());
    } catch (error) {
      if (isNovaApiError(error) && error.code === RECOVERY_ERROR.TOO_MANY_REQUESTS) {
        setError('email', { message: error.message }, { shouldFocus: true });
      } else if (!applyServerViolations(error, setError)) {
        handleApiError(error);
      }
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
