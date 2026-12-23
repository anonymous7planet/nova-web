/**
 * 내 정보 화면 (/me)
 *
 * - 사진·기본 정보: 서버 내 정보(`GET /members/me`)와 내 사진을 보여 준다
 * - 프로필 수정, 사진 관리 바로가기
 * - 계정: 비밀번호 변경, 이 기기 로그아웃, 모든 기기 로그아웃(확인 창), 회원 탈퇴
 */
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { GenderCode, useLogout, useLogoutAll } from '@/features/auth';
import { ProfilePhotoGrid } from '@/features/photo';
import { useMyInfo } from '@/features/profile';
import { Button } from '@/shared/ui/Button';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Skeleton, SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';
import { formatPhone } from '@/shared/utils/string';

export default function MyPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: info, isPending, isError, refetch } = useMyInfo();
  const logout = useLogout();
  const logoutAll = useLogoutAll();

  const goLogin = () => void navigate('/login', { replace: true });

  const handleLogoutAll = async () => {
    const confirmed = await dialog.confirm({
      title: t('me.logoutAllConfirmTitle'),
      message: t('me.logoutAllConfirmMessage'),
    });
    if (confirmed) logoutAll.mutate(undefined, { onSuccess: goLogin });
  };

  const gender = GenderCode.fromCode(info?.gender);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
      <h1 className="text-2xl font-bold">{t('me.title')}</h1>

      {isPending && <MyPageSkeleton />}
      {isError && <ErrorState onRetry={() => void refetch()} />}

      {info && (
        <>
          <Card as="section" title={t('me.photos')}>
            <div className="flex flex-col gap-3">
              <ProfilePhotoGrid />
              <Link to="/me/photos" className={buttonVariants({ variant: 'outline' })}>
                {t('me.managePhotos')}
              </Link>
            </div>
          </Card>

          <Card as="section" title={t('me.profile')}>
            <div className="flex flex-col gap-3">
              <div>
                <p className="text-lg font-semibold">{info.nickname}</p>
                <p className="truncate text-sm text-muted-foreground">{info.account.email}</p>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                <dt className="text-muted-foreground">{t('me.name')}</dt>
                <dd>{info.account.name}</dd>
                <dt className="text-muted-foreground">{t('me.phoneNumber')}</dt>
                <dd>{formatPhone(info.account.phoneNumber)}</dd>
                <dt className="text-muted-foreground">{t('me.birthDate')}</dt>
                <dd>{info.birthDate}</dd>
                <dt className="text-muted-foreground">{t('me.gender')}</dt>
                <dd>{gender ? t(gender.labelKey) : '-'}</dd>
                <dt className="text-muted-foreground">{t('me.address')}</dt>
                <dd>
                  {info.account.city} {info.account.district}
                </dd>
              </dl>
              <Link to="/me/edit" className={buttonVariants({ variant: 'outline' })}>
                {t('profile.title')}
              </Link>
            </div>
          </Card>
        </>
      )}

      <Card as="section" title={t('me.security')}>
        <div className="flex flex-col gap-3">
          <Link to="/me/password" className={buttonVariants({ variant: 'outline' })}>
            {t('account.password.title')}
          </Link>
          <div className="flex flex-col gap-2 border-t border-border pt-3">
            <p className="text-sm text-muted-foreground">{t('me.logoutDesc')}</p>
            <Button
              variant="outline"
              loading={logout.isPending}
              onClick={() => logout.mutate(undefined, { onSettled: goLogin })}
            >
              {t('nav.logout')}
            </Button>
          </div>
          <div className="flex flex-col gap-2 border-t border-border pt-3">
            <p className="text-sm text-muted-foreground">{t('me.logoutAllDesc')}</p>
            <Button
              variant="danger"
              loading={logoutAll.isPending}
              onClick={() => void handleLogoutAll()}
            >
              {t('me.logoutAll')}
            </Button>
          </div>
        </div>
      </Card>

      <p className="text-center text-sm">
        <Link to="/me/withdraw" className="text-muted-foreground underline">
          {t('account.withdraw.title')}
        </Link>
      </p>
    </div>
  );
}

/** 내 정보 로딩 중: 실제 카드 모양대로 회색 자리를 보여 준다 */
function MyPageSkeleton() {
  return (
    <SkeletonArea className="flex flex-col gap-4">
      <Card>
        <Skeleton className="mb-3 h-4 w-16" />
        <div className="grid grid-cols-3 gap-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="aspect-square rounded-lg" />
          ))}
        </div>
      </Card>
      <Card>
        <Skeleton className="mb-3 h-4 w-16" />
        <Skeleton className="mb-2 h-6 w-28" />
        <SkeletonText lines={4} />
      </Card>
      <Card>
        <Skeleton className="mb-3 h-4 w-16" />
        <Skeleton className="h-10 w-full" />
      </Card>
    </SkeletonArea>
  );
}
