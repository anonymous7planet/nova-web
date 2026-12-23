/**
 * 로그인 폼
 *
 * - react-hook-form: 입력값·오류 상태 관리 (Spring 의 `@ModelAttribute` + `BindingResult` 같은 역할)
 * - zod: 입력 규칙 정의 (Bean Validation 의 `@NotBlank`, `@Email` 같은 역할)
 * - 서버가 입력 오류(violations)를 보내면 해당 입력칸 아래에 보여 준다.
 * - 비밀번호 보기 버튼(`PasswordInput`)
 * - 이메일 저장: 체크하고 로그인에 성공하면 이메일을 이 기기에 기억한다 (`model/savedEmail.ts`)
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { z } from 'zod';
import { ErrorCode } from '@/shared/api/errorCodes';
import { applyServerViolations } from '@/shared/api/formErrors';
import { handleApiError } from '@/shared/api/errorHandler';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { Button } from '@/shared/ui/Button';
import { Checkbox } from '@/shared/ui/Checkbox';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { PasswordInput } from '@/shared/ui/PasswordInput';
import { rules } from '@/shared/utils/validation';
import { useLogin } from '../hooks/useAuth';
import { savedEmail } from '../model/savedEmail';

const loginSchema = z.object({
  email: rules.email(),
  password: rules.required(),
  /** 이메일 저장 (서버로 보내지 않는다) */
  rememberEmail: z.boolean(),
});
export type LoginFormValues = z.infer<typeof loginSchema>;

/** 로그인 칸 아래에 바로 보여 줄 오류 (확인 창 대신) */
const INLINE_ERROR_CODES = new Set<string>([
  ErrorCode.LOGIN_FAILED,
  ErrorCode.USER_WITHDRAWN,
  ErrorCode.ACCOUNT_LOCKED,
]);

export interface LoginFormProps {
  /** 로그인 성공 후 실행 (예: 원래 가려던 화면으로 이동) */
  onSuccess?: () => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const { t } = useTranslation('auth');
  const login = useLogin();
  // 저장된 이메일은 처음 그릴 때 한 번만 읽는다
  const [initialEmail] = useState(() => savedEmail.get());
  // 로그인 실패·탈퇴·잠김 안내 (서버 문구)
  const [loginError, setLoginError] = useState<{ code: string; message: string } | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: initialEmail ?? '',
      password: '',
      rememberEmail: initialEmail !== null,
    },
  });

  const onSubmit = handleSubmit(async ({ rememberEmail, ...request }) => {
    // mutate 의 onSuccess 콜백은 쓰지 않는다: 로그인되자마자 화면이 바뀌어 이 폼이 사라지면
    // 콜백이 불리지 않는다. mutateAsync 의 Promise 는 화면이 바뀌어도 끝까지 이어진다.
    setLoginError(null);
    try {
      await login.mutateAsync(request);
    } catch (error) {
      if (isNovaApiError(error) && INLINE_ERROR_CODES.has(error.code)) {
        setLoginError({ code: error.code, message: error.message });
      } else if (!applyServerViolations(error, setError)) {
        handleApiError(error);
      }
      return;
    }
    if (rememberEmail) savedEmail.save(request.email);
    else savedEmail.clear();
    onSuccess?.();
  });

  return (
    <form onSubmit={(e) => void onSubmit(e)} noValidate className="flex flex-col gap-4">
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
        <PasswordInput
          id="password"
          autoComplete="current-password"
          invalid={!!errors.password}
          {...register('password')}
        />
      </FormField>
      <Checkbox label={t('login.rememberEmail')} {...register('rememberEmail')} />
      {loginError && (
        <div role="alert" className="rounded-md bg-danger/10 p-3 text-sm text-danger">
          <p>{loginError.message}</p>
          {loginError.code === ErrorCode.ACCOUNT_LOCKED && (
            <p className="mt-1">
              {t('login.lockedHint')}{' '}
              <Link to="/reset-password" className="font-medium underline">
                {t('login.resetPassword')}
              </Link>
            </p>
          )}
        </div>
      )}
      <Button type="submit" fullWidth loading={login.isPending}>
        {login.isPending ? t('login.submitting') : t('login.submit')}
      </Button>
    </form>
  );
}
