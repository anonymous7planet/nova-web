/**
 * 회원가입 ① 계정·연락처 단계: 이메일(+인증), 비밀번호, 이름, 휴대폰, 본인인증, 주소
 */
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { env } from '@/shared/config/env';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { verifyIdentity } from '../api/identityVerification';
import type { SignupFormValues } from '../model/schema';
import { AddressFields } from './AddressFields';
import { EmailVerificationField } from './EmailVerificationField';
import { TextField } from './fields';

export function AccountStep() {
  const { t } = useTranslation('auth');

  return (
    <div className="flex flex-col gap-4">
      <EmailVerificationField />
      <TextField
        name="password"
        type="password"
        autoComplete="new-password"
        hint={t('signup.hint.password')}
        required
      />
      <TextField name="passwordConfirm" type="password" autoComplete="new-password" required />
      <TextField name="name" autoComplete="name" required />
      <TextField
        name="phoneNumber"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder={t('signup.placeholder.phoneNumber')}
        required
      />
      <IdentityField />
      <AddressFields />
    </div>
  );
}

/** 본인인증 버튼. 인증하면 CI 값을 폼에 넣고 "완료" 로 바뀐다 */
function IdentityField() {
  const { t } = useTranslation('auth');
  const {
    setValue,
    setError,
    watch,
    formState: { errors },
  } = useFormContext<SignupFormValues>();
  const [verifying, setVerifying] = useState(false);
  const verified = watch('ci') !== '';

  const handleVerify = async () => {
    setVerifying(true);
    try {
      const { ci } = await verifyIdentity();
      setValue('ci', ci, { shouldValidate: true });
    } catch {
      setError('ci', { type: 'identity', message: 'auth:signup.identity.failed' });
    } finally {
      setVerifying(false);
    }
  };

  return (
    <FormField
      label={t('signup.field.identity')}
      htmlFor="identity"
      error={errors.ci?.message}
      required
    >
      {/* 라벨을 버튼이 아닌 묶음(div)에 연결해 버튼 이름이 "본인인증 하기" 로 읽히게 한다 */}
      <div id="identity">
        {verified ? (
          <p className="flex h-10 items-center font-medium text-success">
            ✓ {t('signup.identity.done')}
          </p>
        ) : (
          <Button
            type="button"
            variant="outline"
            fullWidth
            loading={verifying}
            onClick={() => void handleVerify()}
          >
            {t('signup.identity.button')}
          </Button>
        )}
      </div>
      {env.isDev && !verified && (
        <p className="text-sm text-muted-foreground">{t('signup.identity.devNotice')}</p>
      )}
    </FormField>
  );
}
