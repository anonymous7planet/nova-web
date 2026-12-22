/**
 * 프로필 수정 화면 (/me/edit)
 *
 * 서버에서 내 정보를 받아 폼을 채우고, 저장하면 내 정보 화면으로 돌아간다.
 */
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { ProfileEditForm, useMyInfo } from '@/features/profile';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Spinner } from '@/shared/ui/Spinner';

export default function ProfileEditPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: info, isPending, isError, refetch } = useMyInfo();

  return (
    <section className="mx-auto flex w-full max-w-lg flex-col gap-4">
      <h1 className="text-2xl font-bold">{t('profile.title')}</h1>
      {isPending && <Spinner size="lg" className="mx-auto my-8" />}
      {isError && <ErrorState onRetry={() => void refetch()} />}
      {info && (
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <ProfileEditForm
            info={info}
            onSuccess={() => {
              void dialog.alert({ message: t('profile.saved') });
              void navigate('/me', { replace: true });
            }}
            onCancel={() => void navigate('/me')}
          />
        </div>
      )}
    </section>
  );
}
