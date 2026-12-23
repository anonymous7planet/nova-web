/**
 * 내 프로필 사진 보기 (3칸 격자, 첫 장에 "대표" 표시)
 *
 * 사진은 로그인 토큰이 있어야 받을 수 있어서 한 장씩 받아 보여 준다 (`useProfileImage`).
 * 사진이 없으면 "아직 사진이 없습니다" 를 보여 준다.
 *
 * @example
 * <ProfilePhotoGrid />
 */
import { useTranslation } from 'react-i18next';
import { YesNoCode } from '@/shared/api/codes';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Spinner } from '@/shared/ui/Spinner';
import { useMyProfileImages, useProfileImage } from '../hooks/useProfileImages';
import type { ProfileImage } from '../model/profileImage';

export function ProfilePhotoGrid() {
  const { t } = useTranslation('auth');
  const { data: images, isPending, isError, refetch } = useMyProfileImages();

  if (isPending) return <Spinner />;
  if (isError) return <ErrorState onRetry={() => void refetch()} />;
  if (images.length === 0) return <p className="text-sm text-gray-500">{t('photo.empty')}</p>;

  return (
    <ul className="grid grid-cols-3 gap-2">
      {images.map((image, index) => (
        <li key={image.imageId}>
          <PhotoTile image={image} label={t('photo.view', { number: index + 1 })} />
        </li>
      ))}
    </ul>
  );
}

function PhotoTile({ image, label }: { image: ProfileImage; label: string }) {
  const { t } = useTranslation('auth');
  const { imgRef, isReady, isError } = useProfileImage(image.url);

  return (
    <div className="relative aspect-square overflow-hidden rounded-lg bg-gray-100">
      <img ref={imgRef} alt={label} hidden={!isReady} className="size-full object-cover" />
      {!isReady && (
        <div className="grid size-full place-items-center text-xs text-gray-400">
          {isError ? t('photo.loadFailed') : <Spinner size="sm" />}
        </div>
      )}
      {image.isMain === YesNoCode.YES.code && (
        <span className="absolute top-1 left-1 rounded bg-primary px-1.5 py-0.5 text-xs text-primary-foreground">
          {t('photo.main')}
        </span>
      )}
    </div>
  );
}
