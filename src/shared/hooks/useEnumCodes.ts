/**
 * 서버 코드 목록을 받아 선택 상자·체크 목록에 쓰기 좋은 형태로 돌려준다.
 *
 * - 코드는 거의 바뀌지 않으므로 한 번 받으면 화면을 옮겨도 다시 받지 않는다 (`staleTime: Infinity`)
 * - 받는 중이거나 실패하면 `options` 는 빈 배열이다
 *
 * @example
 * const bodyType = useEnumCodes('bodyType');
 * <Select options={bodyType.options} disabled={bodyType.isLoading} />
 * bodyType.labelOf('SLIM'); // '마른'
 */
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { fetchEnumCodes, type EnumCode } from '@/shared/api/enumCodes';

/** 선택 상자용 항목 */
export interface CodeOption {
  value: string;
  label: string;
}

export function useEnumCodes(enumName: string) {
  const query = useQuery({
    queryKey: ['codes', 'enums', enumName],
    queryFn: () => fetchEnumCodes(enumName),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const codes: EnumCode[] = useMemo(() => query.data?.codes ?? [], [query.data]);
  const options: CodeOption[] = useMemo(
    () => codes.map((item) => ({ value: item.code, label: item.desc })),
    [codes],
  );

  return {
    /** 서버가 준 코드 그대로 */
    codes,
    /** `{ value, label }` 목록 */
    options,
    /** 코드 값으로 표시 이름 찾기. 모르는 값이면 코드 값을 그대로 */
    labelOf: (code: string | null | undefined) =>
      codes.find((item) => item.code === code)?.desc ?? code ?? '',
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}
