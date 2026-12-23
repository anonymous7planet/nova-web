/**
 * 이메일(아이디) 찾기 화면 (`/find-email`)
 *
 * 이름·휴대폰 번호로 찾고, 찾으면 가려진 이메일과 "로그인"·"비밀번호 찾기" 버튼을 보여 준다.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { FindEmailForm } from '@/features/recovery';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';

export default function FindEmailPage() {
  const { t } = useTranslation('auth');
  const [maskedEmail, setMaskedEmail] = useState<string | null>(null);

  return (
    <Card as="section" padding="lg" className="mx-auto mt-8 w-full max-w-sm">
      <h1 className="mb-2 text-2xl font-bold">{t('findEmail.title')}</h1>
      {maskedEmail === null ? (
        <>
          <p className="mb-6 text-sm text-muted-foreground">{t('findEmail.description')}</p>
          <FindEmailForm onFound={setMaskedEmail} />
        </>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">{t('findEmail.result')}</p>
          <p className="rounded-md bg-background p-4 text-center text-lg font-semibold break-all">
            {maskedEmail}
          </p>
          <Link to="/login" className={buttonVariants({ fullWidth: true })}>
            {t('login.title')}
          </Link>
          <Link
            to="/reset-password"
            className={buttonVariants({ variant: 'outline', fullWidth: true })}
          >
            {t('resetPassword.title')}
          </Link>
        </div>
      )}
      <p className="mt-6 text-center text-sm">
        <Link to="/login" className="text-muted-foreground underline">
          {t('recovery.backToLogin')}
        </Link>
      </p>
    </Card>
  );
}
