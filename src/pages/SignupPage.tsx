/**
 * 회원가입 화면 (`/signup`)
 *
 * 프로필 사진까지 이 화면에서 고르고, 가입하기를 누르면
 * 1. 가입 → nova-api 가 준 로그인 응답(토큰)으로 바로 로그인
 * 2. 고른 사진 올리기 → 홈으로 이동
 * 사진만 실패하면 이 화면에 남아 다시 올린다 (`SignupForm` 참고).
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useNavigate } from 'react-router';
import { signInWithResponse, useAuthStore } from '@/features/auth';
import { SignupForm, signupClosedReason, useSignupAvailability } from '@/features/signup';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Card } from '@/shared/ui/Card';

export default function SignupPage() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const status = useAuthStore((s) => s.status);
  // 가입으로 막 로그인된 경우에는 사진을 다 올릴 때까지 이 화면에 머문다
  const [signedUp, setSignedUp] = useState(false);

  // 가입 가능 여부: 받는 동안·받지 못하면 그냥 가입을 진행한다 (가입할 때 서버가 다시 검사)
  const availability = useSignupAvailability();
  const closedReason = signedUp ? null : signupClosedReason(availability.data);

  if (status === 'authenticated' && !signedUp) return <Navigate to="/" replace />;

  if (closedReason) {
    return (
      <Card as="section" padding="lg" className="mx-auto mt-4 w-full max-w-md">
        <h1 className="mb-4 text-2xl font-bold">{t('signup.title')}</h1>
        <EmptyState
          icon={
            <span className="text-4xl" aria-hidden>
              🔒
            </span>
          }
          message={t(`signup.limit.${closedReason}.title`)}
          description={t(`signup.limit.${closedReason}.description`)}
          action={
            <Link to="/login" className="font-medium text-primary underline">
              {t('login.title')}
            </Link>
          }
        />
      </Card>
    );
  }

  return (
    <Card as="section" padding="lg" className="mx-auto mt-4 w-full max-w-md">
      <h1 className="mb-4 text-2xl font-bold">{t('signup.title')}</h1>
      {/* 가입 가능 여부를 기다리지 않고 폼을 바로 보여 준다 (자리 표시 → 긴 폼으로 바뀌며 화면이 밀리지 않게).
          결과가 오면 마감된 성별만 고를 수 없게 되고, 모두 마감이면 위의 안내 화면으로 바뀐다 */}
      <SignupForm
        onSignedUp={(response) => {
          setSignedUp(true);
          signInWithResponse(response);
        }}
        onComplete={() => void navigate('/', { replace: true })}
      />
      {!signedUp && (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          {t('signup.link.haveAccount')}{' '}
          <Link to="/login" className="font-medium text-primary underline">
            {t('login.title')}
          </Link>
        </p>
      )}
    </Card>
  );
}
