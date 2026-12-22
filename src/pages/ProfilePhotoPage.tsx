/**
 * 프로필 사진 올리기 화면 (`/me/photos`, 로그인 필요)
 *
 * - 회원가입 직후에는 `?from=signup` 으로 온다. 이때는 "나중에 올리기"(홈으로)를 보여 준다.
 * - 올리고 나면 가입 직후면 홈, 아니면 내 정보로 간다.
 */
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { ProfileImageUploader, ProfilePhotoGrid } from '@/features/profile';

export default function ProfilePhotoPage() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const fromSignup = params.get('from') === 'signup';

  return (
    <section className="mx-auto mt-4 w-full max-w-md rounded-xl bg-white p-6 shadow-sm">
      {fromSignup && (
        <p className="mb-4 rounded-md bg-primary/10 p-3 text-sm text-primary">
          {t('photo.welcome')}
        </p>
      )}
      <h1 className="mb-2 text-2xl font-bold">{t('photo.title')}</h1>
      {!fromSignup && (
        <div className="mb-6 flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-gray-500">{t('photo.current')}</h2>
          <ProfilePhotoGrid />
          <p className="text-xs text-gray-500">{t('photo.replaceHint')}</p>
        </div>
      )}
      <ProfileImageUploader
        onUploaded={() => void navigate(fromSignup ? '/' : '/me', { replace: true })}
      />
      {fromSignup && (
        <p className="mt-4 text-center text-sm">
          <Link to="/" replace className="text-gray-600 underline">
            {t('photo.later')}
          </Link>
        </p>
      )}
    </section>
  );
}
