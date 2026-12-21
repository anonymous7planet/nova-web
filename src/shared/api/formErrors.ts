/**
 * 서버 입력값 오류(violations)를 react-hook-form 입력칸에 연결한다.
 *
 * 서버가 `error.violations: [{ field: 'email', message: '...' }]` 를 보내면
 * 해당 입력칸 아래에 문구가 나온다. 연결한 오류가 있으면 true 를 돌려준다.
 *
 * @example
 * const { setError } = useForm<LoginForm>();
 * mutation.mutate(values, {
 *   onError: (e) => {
 *     if (!applyServerViolations(e, setError)) handleApiError(e);
 *   },
 * });
 */
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { isNovaApiError } from './NovaApiError';

export function applyServerViolations<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): boolean {
  if (!isNovaApiError(error) || !error.hasViolations) return false;
  error.violations.forEach((violation, index) => {
    setError(
      violation.field as Path<T>,
      { type: 'server', message: violation.message },
      { shouldFocus: index === 0 },
    );
  });
  return true;
}
