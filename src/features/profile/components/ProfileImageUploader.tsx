/**
 * 프로필 사진 3~5장 고르기·올리기
 *
 * - 사진을 고르면 미리보기를 보여 준다. 첫 장이 대표 사진이다 ("대표로" 를 누르면 맨 앞으로).
 * - 형식(JPEG·PNG)·크기(10MB)·개수(3~5장)를 올리기 전에 검사한다. 서버도 같은 규칙으로 다시 검사한다.
 * - 올리면 기존 사진은 모두 바뀐다 (전체 교체).
 *
 * @example
 * <ProfileImageUploader onUploaded={() => navigate('/')} />
 */
import { useEffect, useId, useMemo, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { useUploadProfileImages } from '../hooks/useProfileImages';
import { moveToFront, PROFILE_IMAGE_RULE, validateProfileImages } from '../model/profileImage';

export interface ProfileImageUploaderProps {
  onUploaded?: () => void;
}

export function ProfileImageUploader({ onUploaded }: ProfileImageUploaderProps) {
  const { t } = useTranslation('auth');
  const inputId = useId();
  const upload = useUploadProfileImages();
  const [files, setFiles] = useState<File[]>([]);
  const [showError, setShowError] = useState(false);

  // 미리보기 주소: 사진이 바뀌면 새로 만들고, 쓰지 않는 주소는 메모리에서 지운다
  const previews = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  const error = validateProfileImages(files);
  const full = files.length >= PROFILE_IMAGE_RULE.max;

  const addFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? []);
    // 같은 사진을 다시 고를 수 있도록 값을 비운다
    event.target.value = '';
    setFiles((current) => [...current, ...picked].slice(0, PROFILE_IMAGE_RULE.max));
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
      <p id={`${inputId}-hint`} className="text-sm text-gray-600">
        {t('photo.hint', { min: PROFILE_IMAGE_RULE.min, max: PROFILE_IMAGE_RULE.max })}
      </p>

      <ul
        className="grid grid-cols-3 gap-2"
        aria-label={t('photo.selected', { count: files.length })}
      >
        {files.map((file, index) => (
          <li key={`${file.name}-${file.lastModified}-${index}`} className="flex flex-col gap-1">
            <div className="relative aspect-square overflow-hidden rounded-md bg-gray-100">
              <img
                src={previews[index]}
                alt={t('photo.preview', { number: index + 1 })}
                className="h-full w-full object-cover"
              />
              {index === 0 && (
                <span className="absolute top-1 left-1 rounded bg-primary px-1.5 py-0.5 text-xs text-white">
                  {t('photo.main')}
                </span>
              )}
            </div>
            <div className="flex justify-between text-xs">
              {index > 0 ? (
                <button
                  type="button"
                  className="text-primary underline"
                  aria-label={t('photo.makeMainLabel', { number: index + 1 })}
                  onClick={() => setFiles((current) => moveToFront(current, index))}
                >
                  {t('photo.makeMain')}
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                className="text-gray-500 underline"
                aria-label={t('photo.removeLabel', { number: index + 1 })}
                onClick={() => setFiles((current) => current.filter((_, i) => i !== index))}
              >
                {t('photo.remove')}
              </button>
            </div>
          </li>
        ))}
        {!full && (
          <li>
            <label
              htmlFor={inputId}
              className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-gray-300 text-sm text-gray-500 hover:border-primary"
            >
              <span aria-hidden="true" className="text-2xl">
                +
              </span>
              {t('photo.add')}
            </label>
          </li>
        )}
      </ul>
      <input
        id={inputId}
        type="file"
        accept={PROFILE_IMAGE_RULE.types.join(',')}
        multiple
        aria-describedby={`${inputId}-hint`}
        className="sr-only"
        onChange={addFiles}
      />

      {showError && error && (
        <p role="alert" className="text-sm text-red-600">
          {t(`photo.error.${error}`, {
            min: PROFILE_IMAGE_RULE.min,
            max: PROFILE_IMAGE_RULE.max,
          })}
        </p>
      )}

      <Button fullWidth loading={upload.isPending} onClick={() => void submit()}>
        {t('photo.upload', { count: files.length })}
      </Button>
    </div>
  );
}
