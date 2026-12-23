/**
 * 프로필 수정 화면 (/me/edit)
 *
 * 서버에서 내 정보를 받아 폼을 채우고, 저장하면 내 정보 화면으로 돌아간다.
 */
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { ProfileEditForm, useMyInfo } from '@/features/profile';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Skeleton, SkeletonArea } from '@/shared/ui/Skeleton';
import { Card } from '@/shared/ui/Card';

export default function ProfileEditPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: info, isPending, isError, refetch } = useMyInfo();

  return (
    <section className="mx-auto flex w-full max-w-lg flex-col gap-4">
      <h1 className="text-2xl font-bold">{t('profile.title')}</h1>
      {isPending && (
        <SkeletonArea>
          <Card className="flex flex-col gap-5">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex flex-col gap-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </Card>
        </SkeletonArea>
      )}
      {isError && <ErrorState onRetry={() => void refetch()} />}
      {info && (
        <Card>
          <ProfileEditForm
            info={info}
            onSuccess={() => {
              toast.success(t('profile.saved'));
              void navigate('/me', { replace: true });
            }}
            onCancel={() => void navigate('/me')}
          />
        </Card>
      )}
    </section>
  );
}
