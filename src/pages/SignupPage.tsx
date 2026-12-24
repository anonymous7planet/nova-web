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
import { Skeleton, SkeletonArea } from '@/shared/ui/Skeleton';
import { Card } from '@/shared/ui/Card';

export default function SignupPage() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const status = useAuthStore((s) => s.status);
  // 가입으로 막 로그인된 경우에는 사진을 다 올릴 때까지 이 화면에 머문다
  const [signedUp, setSignedUp] = useState(false);

  // 가입 가능 여부: 받는 중이면 자리만 보여 주고, 받지 못하면 그냥 가입을 진행한다 (가입할 때 서버가 다시 검사)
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
      {availability.isPending && !signedUp ? (
        <SkeletonArea label={t('signup.limit.checking')}>
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </SkeletonArea>
      ) : (
        <SignupForm
          onSignedUp={(response) => {
            setSignedUp(true);
            signInWithResponse(response);
          }}
          onComplete={() => void navigate('/', { replace: true })}
        />
      )}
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
