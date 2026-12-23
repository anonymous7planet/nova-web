/**
 * 프로필 사진 3~5장 고르기 + 올리기 (사진 관리 화면용)
 *
 * - 고르기는 `ProfileImagePicker`, 올리기는 `PUT /members/me/profile-images` (전체 교체).
 * - 형식(JPEG·PNG)·크기(10MB)·개수(3~5장)를 올리기 전에 검사한다. 서버도 같은 규칙으로 다시 검사한다.
 * - 사진을 고르기 전에는 올리기 버튼을 누를 수 없다.
 *
 * @example
 * <ProfileImageUploader onUploaded={() => navigate('/me')} />
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { useUploadProfileImages } from '../hooks/useProfileImages';
import { validateProfileImages } from '../model/profileImage';
import { ProfileImagePicker } from './ProfileImagePicker';

export interface ProfileImageUploaderProps {
  onUploaded?: () => void;
}

export function ProfileImageUploader({ onUploaded }: ProfileImageUploaderProps) {
  const { t } = useTranslation('auth');
  const upload = useUploadProfileImages();
  const [files, setFiles] = useState<File[]>([]);
  const [showError, setShowError] = useState(false);
  const error = validateProfileImages(files);

  const change = (next: File[]) => {
    setFiles(next);
    setShowError(true);
  };

  const submit = async () => {
    setShowError(true);
    if (error) return;
    try {
      await upload.mutateAsync(files);
    } catch {
      return; // 오류 문구는 공통 처리기가 보여 준다
    }
    onUploaded?.();
  };

  return (
    <div className="flex flex-col gap-4">
      <ProfileImagePicker files={files} onChange={change} error={showError ? error : null} />
      <Button
        fullWidth
        loading={upload.isPending}
        disabled={files.length === 0}
        onClick={() => void submit()}
      >
        {t('photo.upload', { count: files.length })}
      </Button>
    </div>
  );
}
