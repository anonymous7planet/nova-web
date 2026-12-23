/**
 * 계정 관리 훅 (비밀번호 변경·선택 약관·탈퇴)
 *
 * @example
 * const change = useChangePassword();
 * await change.mutateAsync(values); // 성공하면 새 토큰으로 바꿔 둔다
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { signInWithResponse, useAuthStore } from '@/features/auth';
import { myInfoKeys, type MyInfo } from '@/features/profile';
import { toYesNo } from '@/shared/api/codes';
import { tokenStore } from '@/shared/auth/tokenStore';
import { accountApi } from '../api/accountApi';
import type { PasswordChangeFormValues, WithdrawFormValues } from '../model/schema';

/** 비밀번호 변경. 서버가 새 토큰을 주므로 이 기기는 로그인이 이어진다 */
export function useChangePassword() {
  return useMutation({
    mutationFn: (values: PasswordChangeFormValues) => accountApi.changePassword(values),
    onSuccess: signInWithResponse,
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 선택 약관(위치기반·마케팅) 동의 변경. 성공하면 내 정보 캐시의 동의 상태를 바꾼다 */
export function useUpdateAgreements() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: { isLocationAgreed: boolean; isMarketingAgreed: boolean }) =>
      accountApi.updateAgreements({
        isLocationAgreed: toYesNo(values.isLocationAgreed),
        isMarketingAgreed: toYesNo(values.isMarketingAgreed),
      }),
    onSuccess: (agreements) => {
      queryClient.setQueryData<MyInfo>(myInfoKeys.me, (info) =>
        info ? { ...info, account: { ...info.account, agreements } } : info,
      );
    },
  });
}

/** 탈퇴. 성공하면 이 기기의 로그인 정보와 캐시를 모두 지운다 */
export function useWithdraw() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: WithdrawFormValues) =>
      accountApi.withdraw({ password: values.password, reason: values.reason.trim() || null }),
    onSuccess: () => {
      tokenStore.clear();
      useAuthStore.getState().signOut();
      queryClient.clear();
    },
    meta: { skipGlobalErrorHandler: true },
  });
}
