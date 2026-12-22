/**
 * 내 정보 화면 (`/me`, 로그인 필요)
 *
 * - 기본 정보: 로그인할 때 받은 이메일·이름·성별을 보여 준다
 *   (nova-api에 "내 정보 조회" API가 생기면 useQuery로 바꾼다)
 * - 정보 변경: `/me/edit` 로 이동
 * - 로그인 관리: 이 기기 로그아웃, 모든 기기 로그아웃(확인 창을 거친다)
 */
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { GenderCode, useAuthStore, useLogout, useLogoutAll } from '@/features/auth';
import { Button } from '@/shared/ui/Button';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { dialog } from '@/shared/ui/dialog/dialogStore';

export default function MyPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const logoutAll = useLogoutAll();
  const gender = GenderCode.fromCode(user?.gender);

  const goLogin = () => void navigate('/login', { replace: true });

  const handleLogoutAll = async () => {
    const confirmed = await dialog.confirm({
      title: t('me.logoutAllConfirmTitle'),
      message: t('me.logoutAllConfirmMessage'),
    });
    if (confirmed) logoutAll.mutate(undefined, { onSuccess: goLogin });
  };

  return (
    <section className="mx-auto flex w-full max-w-lg flex-col gap-4">
      <h1 className="text-2xl font-bold">{t('me.title')}</h1>

      {/* 기본 정보 */}
      <div className="rounded-xl bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div
            aria-hidden="true"
            className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-lg font-bold text-primary-foreground"
          >
            {user?.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold">{user?.name}</p>
            <p className="truncate text-sm text-gray-500">{user?.email}</p>
          </div>
        </div>
        <h2 className="mb-2 text-sm font-semibold text-gray-500">{t('me.profile')}</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="text-gray-500">{t('me.email')}</dt>
          <dd className="break-all">{user?.email}</dd>
          <dt className="text-gray-500">{t('me.name')}</dt>
          <dd>{user?.name}</dd>
          <dt className="text-gray-500">{t('me.gender')}</dt>
          <dd>{gender ? t(gender.labelKey) : '-'}</dd>
        </dl>
        <Link
          to="/me/edit"
          className={buttonVariants({ variant: 'outline', className: 'mt-4 w-full' })}
        >
          {t('profile.title')}
        </Link>
      </div>

      {/* 로그인 관리 */}
      <div className="flex flex-col gap-4 rounded-xl bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-gray-500">{t('me.security')}</h2>
        <div className="flex flex-col gap-2">
          <p className="text-sm text-gray-600">{t('me.logoutDesc')}</p>
          <Button
            variant="outline"
            loading={logout.isPending}
            onClick={() => logout.mutate(undefined, { onSettled: goLogin })}
          >
            {t('nav.logout')}
          </Button>
        </div>
        <div className="flex flex-col gap-2 border-t border-gray-100 pt-4">
          <p className="text-sm text-gray-600">{t('me.logoutAllDesc')}</p>
          <Button
            variant="danger"
            loading={logoutAll.isPending}
            onClick={() => void handleLogoutAll()}
          >
            {t('me.logoutAll')}
          </Button>
        </div>
      </div>
    </section>
  );
}
