/**
 * 회원가입 화면 (`/signup`)
 *
 * nova-api 는 가입과 동시에 로그인 응답(토큰)을 준다. 그래서 가입하면 바로 로그인 상태로 만들고,
 * 프로필 사진 올리기 화면(`/me/photos?from=signup`)으로 보낸다. 사진은 나중에 올려도 된다.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useNavigate } from 'react-router';
import { signInWithResponse, useAuthStore } from '@/features/auth';
import { SignupForm } from '@/features/signup';

export const SIGNUP_NEXT_PATH = '/me/photos?from=signup';

export default function SignupPage() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const status = useAuthStore((s) => s.status);
  // 가입으로 막 로그인된 경우에는 홈이 아니라 사진 화면으로 보낸다
  const [signedUp, setSignedUp] = useState(false);

  if (status === 'authenticated' && !signedUp) return <Navigate to="/" replace />;

  return (
    <section className="mx-auto mt-4 w-full max-w-md rounded-xl bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-bold">{t('signup.title')}</h1>
      <SignupForm
        onSuccess={(response) => {
          setSignedUp(true);
          signInWithResponse(response);
          void navigate(SIGNUP_NEXT_PATH, { replace: true });
        }}
      />
      <p className="mt-6 text-center text-sm text-gray-600">
        {t('signup.link.haveAccount')}{' '}
        <Link to="/login" className="font-medium text-primary underline">
          {t('login.title')}
        </Link>
      </p>
    </section>
  );
}
