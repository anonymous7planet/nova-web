/**
 * 회원 탈퇴 화면 (/me/withdraw)
 *
 * 탈퇴하면 모든 기기에서 로그아웃되고, 정해진 기간 동안 같은 정보로 다시 가입할 수 없다.
 */
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { WithdrawForm } from '@/features/account';
import { dialog } from '@/shared/ui/dialog/dialogStore';

export default function WithdrawPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <section className="mx-auto flex w-full max-w-md flex-col gap-4">
      <h1 className="text-2xl font-bold">{t('account.withdraw.title')}</h1>
      <div className="flex flex-col gap-4 rounded-xl bg-white p-5 shadow-sm">
        <ul className="list-disc space-y-1 rounded-md bg-red-50 p-3 pl-7 text-sm text-red-700">
          <li>{t('account.withdraw.notice1')}</li>
          <li>{t('account.withdraw.notice2')}</li>
        </ul>
        <WithdrawForm
          onSuccess={() => {
            void navigate('/login', { replace: true });
            void dialog.alert({ message: t('account.withdraw.done') });
          }}
          onCancel={() => void navigate('/me')}
        />
      </div>
    </section>
  );
}
