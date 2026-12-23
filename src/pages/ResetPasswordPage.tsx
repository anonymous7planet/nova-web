/**
 * 비밀번호 찾기 화면 (`/reset-password`)
 *
 * ① 이메일 입력 → 인증번호 받기 ② 인증번호 + 새 비밀번호 입력 → ③ 로그인 화면으로
 *
 * 가입 여부와 상관없이 같은 안내를 보여 준다 (다른 사람이 가입 여부를 알아내지 못하게).
 * 비밀번호를 바꾸면 서버가 모든 기기를 로그아웃시키므로 새 비밀번호로 다시 로그인한다.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { savedEmail } from '@/features/auth';
import { ResetCodeRequestForm, ResetPasswordForm } from '@/features/recovery';
import { Card } from '@/shared/ui/Card';

export default function ResetPasswordPage() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  /** 인증번호를 보낸 이메일. 없으면 ① 단계 */
  const [email, setEmail] = useState<string | null>(null);
  // "이메일 저장"으로 기억한 이메일이 있으면 채워 준다. 이메일을 다시 입력할 때는 마지막 값을 채운다
  const [defaultEmail, setDefaultEmail] = useState(() => savedEmail.get() ?? '');

  return (
    <Card as="section" padding="lg" className="mx-auto mt-8 w-full max-w-sm">
      <h1 className="mb-2 text-2xl font-bold">{t('resetPassword.title')}</h1>
      {email === null ? (
        <>
          <p className="mb-6 text-sm text-muted-foreground">{t('resetPassword.description')}</p>
          <ResetCodeRequestForm
            defaultEmail={defaultEmail}
            onSent={(sentTo) => {
              setDefaultEmail(sentTo);
              setEmail(sentTo);
            }}
          />
        </>
      ) : (
        <div className="mt-4">
          <ResetPasswordForm
            email={email}
            onDone={() => {
              toast.success(t('resetPassword.done'));
              void navigate('/login', { replace: true });
            }}
            onChangeEmail={() => setEmail(null)}
          />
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
