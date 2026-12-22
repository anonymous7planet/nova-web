/**
 * 내 정보 변경 요청 훅
 *
 * 성공하면 화면에 보이는 로그인 정보(`useAuthStore` 의 user 이름)도 함께 바꾼다.
 * 입력 오류(violations)는 폼이 직접 칸에 붙이므로 공통 오류 처리기를 건너뛴다.
 *
 * @example
 * const update = useUpdateProfile();
 * update.mutate(values, { onSuccess: () => navigate('/me') });
 */
import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth';
import { profileApi } from '../api/profileApi';
import { toUpdateProfileRequest, type ProfileEditFormValues } from '../model/schema';

export function useUpdateProfile() {
  return useMutation({
    mutationFn: (values: ProfileEditFormValues) =>
      profileApi.updateMe(toUpdateProfileRequest(values)),
    onSuccess: (result, values) => {
      const { user } = useAuthStore.getState();
      if (user) useAuthStore.setState({ user: { ...user, name: result?.name ?? values.name } });
    },
    meta: { skipGlobalErrorHandler: true },
  });
}
