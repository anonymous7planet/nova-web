/**
 * 내 정보 변경 화면 (`/me/edit`, 로그인 필요)
 *
 * 저장하면 완료 안내를 띄우고 내 정보 화면으로 돌아간다.
 */
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { ProfileEditForm } from '@/features/profile';
import { dialog } from '@/shared/ui/dialog/dialogStore';

export default function ProfileEditPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <section className="mx-auto flex w-full max-w-lg flex-col gap-4">
      <h1 className="text-2xl font-bold">{t('profile.title')}</h1>
      <div className="rounded-xl bg-white p-5 shadow-sm">
        <ProfileEditForm
          onSuccess={() => {
            void dialog.alert({ message: t('profile.saved') });
            void navigate('/me', { replace: true });
          }}
          onCancel={() => void navigate('/me')}
        />
      </div>
    </section>
  );
}
