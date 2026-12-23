/**
 * 목록 예제의 검색·분류·정렬 입력 줄
 *
 * - 검색어는 입력이 0.3초 멈추면 반영한다 (`debounce`). 글자마다 서버를 부르지 않게.
 * - 검색어는 방문 기록을 쌓지 않고(replace) 바꾼다. 뒤로 가기를 눌렀을 때 글자 하나씩 되돌아가지 않게.
 * - 뒤로 가기 등으로 주소가 바뀌면 입력칸도 따라 바뀐다.
 *
 * @example
 * <ExamplePostFilters params={list.params} onChange={list.set} />
 */
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ListParamsSetOptions } from '@/shared/hooks/useListParams';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';
import { debounce } from '@/shared/utils/async';
import { EXAMPLE_CATEGORIES, EXAMPLE_SORTS, type ExamplePostQuery } from '../model/types';

export interface ExamplePostFiltersProps {
  params: ExamplePostQuery;
  onChange: (changes: Partial<ExamplePostQuery>, options?: ListParamsSetOptions) => void;
}

/** 정렬 값 → 번역 키 */
const SORT_LABEL: Record<(typeof EXAMPLE_SORTS)[number], string> = {
  'createdAt,desc': 'exampleList.sorts.newest',
  'createdAt,asc': 'exampleList.sorts.oldest',
  'views,desc': 'exampleList.sorts.views',
  'title,asc': 'exampleList.sorts.title',
};

export function ExamplePostFilters({ params, onChange }: ExamplePostFiltersProps) {
  const { t } = useTranslation();
  const [keyword, setKeyword] = useState(params.keyword);
  // 입력이 0.3초 멈추면 주소에 반영. onChange(list.set)는 바뀌지 않는 함수라 한 번만 만든다
  const commitKeyword = useMemo(
    () => debounce((value: string) => onChange({ keyword: value.trim() }, { replace: true }), 300),
    [onChange],
  );
  useEffect(() => () => commitKeyword.cancel(), [commitKeyword]);

  // 주소가 바뀌면(뒤로 가기·조건 초기화) 입력칸을 맞춘다
  const [syncedKeyword, setSyncedKeyword] = useState(params.keyword);
  if (syncedKeyword !== params.keyword) {
    setSyncedKeyword(params.keyword);
    if (keyword.trim() !== params.keyword) setKeyword(params.keyword);
  }

  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
      <FormField label={t('exampleList.search')} htmlFor="example-keyword">
        <Input
          id="example-keyword"
          type="search"
          value={keyword}
          placeholder={t('exampleList.searchPlaceholder')}
          onChange={(e) => {
            setKeyword(e.target.value);
            commitKeyword(e.target.value);
          }}
        />
      </FormField>
      <FormField label={t('exampleList.category')} htmlFor="example-category">
        <Select
          id="example-category"
          value={params.category}
          options={[
            { value: '', label: t('exampleList.categoryAll') },
            ...EXAMPLE_CATEGORIES.map((value) => ({
              value,
              label: t(`exampleList.categories.${value}`),
            })),
          ]}
          onChange={(e) => onChange({ category: e.target.value })}
        />
      </FormField>
      <FormField label={t('exampleList.sort')} htmlFor="example-sort">
        <Select
          id="example-sort"
          value={params.sort}
          options={EXAMPLE_SORTS.map((value) => ({ value, label: t(SORT_LABEL[value]) }))}
          onChange={(e) => onChange({ sort: e.target.value })}
        />
      </FormField>
    </div>
  );
}
