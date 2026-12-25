/**
 * 공지사항 목록 (`/notices?page=`). 고정한 공지가 먼저 온다(서버 정렬).
 */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { useNotices } from '@/features/notice';
import { useListParams } from '@/shared/hooks/useListParams';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { PageLoading } from '@/shared/ui/PageLoading';
import { Pagination } from '@/shared/ui/Pagination';
import { formatDate } from '@/shared/utils/date';

export default function NoticeListPage() {
  const { t } = useTranslation('notice');
  const { search } = useLocation();
  const defaults = useMemo(() => ({ page: 0 }), []);
  const { params, setPage } = useListParams(defaults);
  const { data, isPending, isError, refetch } = useNotices(params.page);

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <h1 className="text-2xl font-bold">{t('title')}</h1>
      {isPending ? (
        <PageLoading />
      ) : isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : data.content.length === 0 ? (
        <EmptyState message={t('empty')} />
      ) : (
        <>
          <ul className="flex flex-col gap-2">
            {data.content.map((notice) => (
              <li key={notice.noticeId}>
                <Link
                  to={`/notices/${notice.noticeId}`}
                  state={{ search }}
                  className="block rounded-xl focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <Card padding="sm">
                    <p className="flex items-start gap-2 font-medium break-keep">
                      {notice.pinned && <Badge variant="solid">{t('pinned')}</Badge>}
                      <span>{notice.title}</span>
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {formatDate(notice.publishAt)}
                    </p>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
    </section>
  );
}
