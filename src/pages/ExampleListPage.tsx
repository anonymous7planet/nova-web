/**
 * 목록 화면 예제 (`/examples/list`, **개발 모드에서만** 열린다)
 *
 * 새 목록 화면을 만들 때 그대로 따라 하면 되는 형태다.
 * 1. 조건(검색·분류·정렬·페이지)은 주소에 담는다 → `useListParams`
 * 2. 조건으로 서버를 부른다 → `useExamplePosts` (다시 받는 동안 이전 페이지 유지)
 * 3. 표 `DataTable` + 페이지 번호 `Pagination`
 * 4. 받는 중·빈 목록·오류·없는 페이지(`?page=99`)를 모두 처리한다
 */
import { useEffect, useMemo } from 'react';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import {
  EXAMPLE_POST_QUERY_DEFAULTS,
  ExamplePostFilters,
  isExampleCategory,
  isExampleSort,
  useExamplePosts,
  type ExamplePost,
} from '@/features/examples';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useListParams } from '@/shared/hooks/useListParams';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Pagination } from '@/shared/ui/Pagination';

type Formatter = ReturnType<typeof useFormatter>;

const CATEGORY_BADGE = { NOTICE: 'danger', EVENT: 'success', UPDATE: 'neutral' } as const;

/** 표 열 정의 (화면 밖에 둬서 그릴 때마다 새 컴포넌트가 생기지 않게) */
const columnsOf = (t: TFunction, f: Formatter): DataTableColumn<ExamplePost>[] => [
  { key: 'id', header: t('exampleList.columns.id'), cell: (row) => row.id, className: 'w-16' },
  { key: 'title', header: t('exampleList.columns.title'), cell: (row) => row.title },
  {
    key: 'category',
    header: t('exampleList.columns.category'),
    cell: (row) => (
      <Badge variant={CATEGORY_BADGE[row.category]}>
        {t(`exampleList.categories.${row.category}`)}
      </Badge>
    ),
  },
  {
    key: 'views',
    header: t('exampleList.columns.views'),
    cell: (row) => f.number(row.views),
    align: 'right',
    className: 'hidden sm:table-cell',
  },
  {
    key: 'createdAt',
    header: t('exampleList.columns.createdAt'),
    cell: (row) => f.date(row.createdAt),
    align: 'right',
    className: 'whitespace-nowrap',
  },
];

export default function ExampleListPage() {
  const { t } = useTranslation();
  const f = useFormatter();
  const list = useListParams(EXAMPLE_POST_QUERY_DEFAULTS);

  // 주소에 잘못된 값이 있으면 기본값으로 (예: ?category=WRONG)
  const query = useMemo(
    () => ({
      ...list.params,
      size: Math.min(Math.max(list.params.size, 1), 100),
      category: isExampleCategory(list.params.category) ? list.params.category : '',
      sort: isExampleSort(list.params.sort) ? list.params.sort : EXAMPLE_POST_QUERY_DEFAULTS.sort,
    }),
    [list.params],
  );
  const posts = useExamplePosts(query);
  const page = posts.data;

  // 없는 페이지면(예: ?page=99) 마지막 페이지로
  const { setPage } = list;
  useEffect(() => {
    if (page && page.totalPages > 0 && query.page >= page.totalPages) {
      setPage(page.totalPages - 1, { replace: true });
    }
  }, [page, query.page, setPage]);

  const columns = columnsOf(t, f);

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold">{t('exampleList.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('exampleList.description')}</p>
      </div>

      <Card>
        <ExamplePostFilters params={query} onChange={list.set} />
      </Card>

      {posts.isError ? (
        <Card>
          <EmptyState
            message={t('state.loadFailed')}
            action={
              <Button variant="outline" onClick={() => void posts.refetch()}>
                {t('button.retry')}
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          {/* 조건을 바꾸면 화면 읽기 프로그램이 건수를 읽어 준다 */}
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {page ? t('exampleList.total', { count: page.totalElements }) : t('state.loading')}
          </p>
          <DataTable
            caption={t('exampleList.caption')}
            hideCaption
            columns={columns}
            rows={page?.content}
            rowKey={(row) => row.id}
            isLoading={posts.isPending}
            loadingRows={query.size}
            className={posts.isPlaceholderData ? 'opacity-60 transition-opacity' : undefined}
            empty={
              <EmptyState
                message={t(list.isFiltered ? 'exampleList.noResult' : 'state.empty')}
                action={
                  list.isFiltered && (
                    <Button variant="outline" onClick={list.reset}>
                      {t('exampleList.resetFilters')}
                    </Button>
                  )
                }
              />
            }
          />
          {page && (
            <Pagination
              page={page.page}
              totalPages={page.totalPages}
              onChange={(next) => list.setPage(next)}
              className="justify-center"
            />
          )}
        </>
      )}
    </section>
  );
}
