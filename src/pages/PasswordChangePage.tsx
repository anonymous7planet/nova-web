/**
 * 비밀번호 변경 화면 (/me/password)
 */
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { PasswordChangeForm } from '@/features/account';
import { Card } from '@/shared/ui/Card';

export default function PasswordChangePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <section className="mx-auto flex w-full max-w-md flex-col gap-4">
      <h1 className="text-2xl font-bold">{t('account.password.title')}</h1>
      <Card>
        <PasswordChangeForm
          onSuccess={() => {
            toast.success(t('account.password.done'));
            void navigate('/me', { replace: true });
          }}
          onCancel={() => void navigate('/me')}
        />
      </Card>
    </section>
  );
}
