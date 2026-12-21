/**
 * 로그인 폼
 *
 * - react-hook-form: 입력값·오류 상태 관리 (Spring 의 `@ModelAttribute` + `BindingResult` 같은 역할)
 * - zod: 입력 규칙 정의 (Bean Validation 의 `@NotBlank`, `@Email` 같은 역할)
 * - 서버가 입력 오류(violations)를 보내면 해당 입력칸 아래에 보여 준다.
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { applyServerViolations } from '@/shared/api/formErrors';
import { handleApiError } from '@/shared/api/errorHandler';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { rules } from '@/shared/utils/validation';
import { useLogin } from '../hooks/useAuth';

const loginSchema = z.object({
  email: rules.email(),
  password: rules.required(),
});
export type LoginFormValues = z.infer<typeof loginSchema>;

export interface LoginFormProps {
  /** 로그인 성공 후 실행 (예: 원래 가려던 화면으로 이동) */
  onSuccess?: () => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const { t } = useTranslation('auth');
  const login = useLogin();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit((values) => {
    login.mutate(values, {
      onSuccess: () => onSuccess?.(),
      onError: (error) => {
        if (!applyServerViolations(error, setError)) handleApiError(error);
      },
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <FormField label={t('login.email')} htmlFor="email" error={errors.email?.message} required>
        <Input
          id="email"
          type="email"
          autoComplete="username"
          invalid={!!errors.email}
          {...register('email')}
        />
      </FormField>
      <FormField
        label={t('login.password')}
        htmlFor="password"
        error={errors.password?.message}
        required
      >
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          invalid={!!errors.password}
          {...register('password')}
        />
      </FormField>
      <Button type="submit" fullWidth loading={login.isPending}>
        {login.isPending ? t('login.submitting') : t('login.submit')}
      </Button>
    </form>
  );
}
