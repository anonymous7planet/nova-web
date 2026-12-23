/**
 * 비밀번호 찾기 화면 (`/reset-password`)
 *
 * 가입한 이메일을 입력하면 재설정 안내 메일을 요청한다.
 * 가입 여부와 상관없이 같은 안내를 보여 준다 (다른 사람이 가입 여부를 알아내지 못하게).
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { savedEmail } from '@/features/auth';
import { ResetPasswordForm } from '@/features/recovery';
import { Card } from '@/shared/ui/Card';

export default function ResetPasswordPage() {
  const { t } = useTranslation('auth');
  const [sentTo, setSentTo] = useState<string | null>(null);
  // "이메일 저장"으로 기억한 이메일이 있으면 채워 준다
  const [defaultEmail] = useState(() => savedEmail.get() ?? '');

  return (
    <Card as="section" padding="lg" className="mx-auto mt-8 w-full max-w-sm">
      <h1 className="mb-2 text-2xl font-bold">{t('resetPassword.title')}</h1>
      {sentTo === null ? (
        <>
          <p className="mb-6 text-sm text-muted-foreground">{t('resetPassword.description')}</p>
          <ResetPasswordForm defaultEmail={defaultEmail} onSent={setSentTo} />
        </>
      ) : (
        <output className="flex flex-col gap-2">
          <p className="font-semibold break-all">{sentTo}</p>
          <p className="text-sm text-muted-foreground">{t('resetPassword.sent')}</p>
          <p className="text-sm text-muted-foreground">{t('resetPassword.sentHint')}</p>
        </output>
      )}
      <p className="mt-6 text-center text-sm">
        <Link to="/login" className="text-muted-foreground underline">
          {t('recovery.backToLogin')}
        </Link>
      </p>
    </Card>
  );
}
