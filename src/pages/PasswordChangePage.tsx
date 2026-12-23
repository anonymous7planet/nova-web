/**
 * 비밀번호 변경 화면 (/me/password)
 */
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { PasswordChangeForm } from '@/features/account';
import { dialog } from '@/shared/ui/dialog/dialogStore';

export default function PasswordChangePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <section className="mx-auto flex w-full max-w-md flex-col gap-4">
      <h1 className="text-2xl font-bold">{t('account.password.title')}</h1>
      <div className="rounded-xl bg-white p-5 shadow-sm">
        <PasswordChangeForm
          onSuccess={() => {
            void dialog.alert({ message: t('account.password.done') });
            void navigate('/me', { replace: true });
          }}
          onCancel={() => void navigate('/me')}
        />
      </div>
    </section>
  );
}
