/**
 * 회원가입 화면 (`/signup`)
 *
 * 가입에 성공하면 완료 안내를 보여 준다. nova-api 는 가입 직후 계정을 `PENDING`(승인 대기)으로 두므로
 * 바로 로그인시키지 않고 "승인 후 로그인할 수 있다" 고 알려 준다.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate } from 'react-router';
import { useAuthStore } from '@/features/auth';
import { SignupForm } from '@/features/signup';
import { buttonVariants } from '@/shared/ui/buttonVariants';

export default function SignupPage() {
  const { t } = useTranslation('auth');
  const status = useAuthStore((s) => s.status);
  const [done, setDone] = useState(false);

  if (status === 'authenticated') return <Navigate to="/" replace />;

  return (
    <section className="mx-auto mt-4 w-full max-w-md rounded-xl bg-white p-6 shadow-sm">
      {done ? (
        <div className="flex flex-col gap-4 text-center">
          <h1 className="text-2xl font-bold">{t('signup.complete.title')}</h1>
          <p className="text-gray-600">{t('signup.complete.description')}</p>
          <Link to="/login" className={buttonVariants({ fullWidth: true })}>
            {t('signup.complete.goLogin')}
          </Link>
        </div>
      ) : (
        <>
          <h1 className="mb-4 text-2xl font-bold">{t('signup.title')}</h1>
          <SignupForm onSuccess={() => setDone(true)} />
          <p className="mt-6 text-center text-sm text-gray-600">
            {t('signup.link.haveAccount')}{' '}
            <Link to="/login" className="font-medium text-primary underline">
              {t('login.title')}
            </Link>
          </p>
        </>
      )}
    </section>
  );
}
