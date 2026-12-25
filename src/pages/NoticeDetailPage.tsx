/**
 * 공지사항 상세 (`/notices/:noticeId`). 없거나 숨긴 공지는 "없는 공지입니다".
 */
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useParams } from 'react-router';
import { useNotice } from '@/features/notice';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { PageLoading } from '@/shared/ui/PageLoading';
import { formatDate } from '@/shared/utils/date';

export default function NoticeDetailPage() {
  const { t } = useTranslation('notice');
  const { noticeId = '' } = useParams();
  const listSearch = (useLocation().state as { search?: string } | null)?.search ?? '';
  const id = /^\d+$/.test(noticeId) ? Number(noticeId) : null;
  const { data, error, refetch } = useNotice(id);
  const notFound = id === null || (isNovaApiError(error) && error.status === 404);

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      {notFound ? (
        <>
          <h1 className="sr-only">{t('title')}</h1>
          <EmptyState message={t('notFound')} />
        </>
      ) : error ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : !data ? (
        <PageLoading />
      ) : (
        <Card as="article">
          <h1 className="text-xl font-bold break-keep">{data.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{formatDate(data.publishAt)}</p>
          <p className="mt-4 break-words whitespace-pre-wrap">{data.content}</p>
        </Card>
      )}
      <Link
        to={`/notices${listSearch}`}
        className={buttonVariants({ variant: 'outline', className: 'self-center' })}
      >
        {t('backToList')}
      </Link>
    </section>
  );
}
