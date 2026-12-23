/**
 * 프로필 사진 관리 화면 (`/me/photos`, 로그인 필요)
 *
 * 지금 사진을 보여 주고, 새로 3~5장을 골라 올리면 모두 바뀐다 (전체 교체). 올리고 나면 내 정보로 간다.
 * 회원가입 때 고르는 사진은 가입 화면에서 바로 올린다.
 */
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { ProfileImageUploader, ProfilePhotoGrid } from '@/features/photo';
import { Card } from '@/shared/ui/Card';

export default function ProfilePhotoPage() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();

  return (
    <Card as="section" padding="lg" className="mx-auto mt-4 w-full max-w-md">
      <h1 className="mb-2 text-2xl font-bold">{t('photo.title')}</h1>
      <div className="mb-6 flex flex-col gap-2">
        <h2 className="text-sm font-semibold text-muted-foreground">{t('photo.current')}</h2>
        <ProfilePhotoGrid />
        <p className="text-xs text-muted-foreground">{t('photo.replaceHint')}</p>
      </div>
      <ProfileImageUploader onUploaded={() => void navigate('/me', { replace: true })} />
    </Card>
  );
}
