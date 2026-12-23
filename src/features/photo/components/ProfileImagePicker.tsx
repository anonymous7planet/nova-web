/**
 * 프로필 사진 고르기 (미리보기·대표 바꾸기·삭제). 올리기는 하지 않는다.
 *
 * - 값(`files`)을 밖에서 받는 제어 컴포넌트다. 회원가입 폼과 사진 관리 화면이 함께 쓴다.
 * - 첫 장이 대표 사진이다 ("대표로" 를 누르면 맨 앞으로).
 * - 최대 장수(5장)를 넘게 고르면 앞에서부터 5장만 남긴다.
 * - `error` 를 주면 그 문구를 보여 준다 (`validateProfileImages` 결과).
 *
 * @example
 * const [files, setFiles] = useState<File[]>([]);
 * <ProfileImagePicker files={files} onChange={setFiles} error={validateProfileImages(files)} />
 */
import { useEffect, useId, useRef, type ChangeEvent, type Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';
import { moveToFront, PROFILE_IMAGE_RULE, type ProfileImageError } from '../model/profileImage';

export interface ProfileImagePickerProps {
  files: readonly File[];
  onChange: (files: File[]) => void;
  /** 보여 줄 오류 (없으면 숨김) */
  error?: ProfileImageError | null;
  /** 파일 입력칸 id (라벨·오류 포커스 연결용). 없으면 자동으로 만든다 */
  id?: string;
  /** 파일 입력칸 ref (폼 라이브러리가 오류 칸으로 포커스할 때 사용) */
  inputRef?: Ref<HTMLInputElement>;
}

export function ProfileImagePicker({
  files,
  onChange,
  error,
  id,
  inputRef,
}: ProfileImagePickerProps) {
  const { t } = useTranslation('auth');
  const autoId = useId();
  const inputId = id ?? autoId;

  const full = files.length >= PROFILE_IMAGE_RULE.max;

  const addFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? []);
    // 같은 사진을 다시 고를 수 있도록 값을 비운다
    event.target.value = '';
    onChange([...files, ...picked].slice(0, PROFILE_IMAGE_RULE.max));
  };

  return (
    <div className="flex flex-col gap-4">
      <p id={`${inputId}-hint`} className="text-sm text-muted-foreground">
        {t('photo.hint', { min: PROFILE_IMAGE_RULE.min, max: PROFILE_IMAGE_RULE.max })}
      </p>

      <ul
        className="grid grid-cols-3 gap-2"
        aria-label={t('photo.selected', { count: files.length })}
      >
        {files.map((file, index) => (
          <li key={`${file.name}-${file.lastModified}-${index}`} className="flex flex-col gap-1">
            <div className="relative aspect-square overflow-hidden rounded-md bg-muted">
              <FilePreview file={file} alt={t('photo.preview', { number: index + 1 })} />
              {index === 0 && (
                <Badge variant="solid" className="absolute top-1 left-1">
                  {t('photo.main')}
                </Badge>
              )}
            </div>
            <div className="flex justify-between text-xs">
              {index > 0 ? (
                <button
                  type="button"
                  className="text-primary underline"
                  aria-label={t('photo.makeMainLabel', { number: index + 1 })}
                  onClick={() => onChange(moveToFront(files, index))}
                >
                  {t('photo.makeMain')}
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                className="text-muted-foreground underline"
                aria-label={t('photo.removeLabel', { number: index + 1 })}
                onClick={() => onChange(files.filter((_, i) => i !== index))}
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
              className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-input text-sm text-muted-foreground hover:border-primary"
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
        ref={inputRef}
        id={inputId}
        type="file"
        accept={PROFILE_IMAGE_RULE.types.join(',')}
        multiple
        aria-describedby={`${inputId}-hint`}
        aria-invalid={error ? true : undefined}
        className="sr-only"
        onChange={addFiles}
      />

      {error && (
        <p role="alert" className="text-sm text-danger">
          {t(`photo.error.${error}`, { min: PROFILE_IMAGE_RULE.min, max: PROFILE_IMAGE_RULE.max })}
        </p>
      )}
    </div>
  );
}

/**
 * 고른 파일 미리보기. 임시 주소(`blob:`)를 만들고, 화면에서 빠지면 메모리에서 지운다.
 * 주소를 만들고 지우는 일을 한 effect 에서 해서, 다시 그려져도(StrictMode 포함) 지운 주소를 쓰지 않는다.
 */
function FilePreview({ file, alt }: { file: File; alt: string }) {
  const imgRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (imgRef.current) imgRef.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return <img ref={imgRef} alt={alt} className="h-full w-full object-cover" />;
}
