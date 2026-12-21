/**
 * 로그인·로그아웃 훅 (TanStack Query 의 useMutation 사용)
 *
 * useMutation: 서버 데이터를 바꾸는 요청(POST·PUT·DELETE)을 보내고,
 * 진행 중(isPending)·실패(error) 상태를 자동으로 관리해 준다.
 *
 * @example
 * const login = useLogin();
 * login.mutate({ email, password });
 * login.isPending // 요청 중이면 true
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { tokenStore } from '@/shared/auth/tokenStore';
import { authApi } from '../api/authApi';
import { useAuthStore } from '../model/authStore';
import type { LoginRequest } from '../model/types';

export function useLogin() {
  const signIn = useAuthStore((s) => s.signIn);

  return useMutation({
    mutationFn: (request: LoginRequest) => authApi.login(request),
    onSuccess: ({ tokenInfo, ...user }) => {
      tokenStore.setTokens(tokenInfo);
      signIn(user);
    },
    // 입력 오류(violations)는 화면에서 입력칸에 연결하므로 공통 처리기를 건너뛴다
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 현재 기기 로그아웃. 서버 요청이 실패해도 이 브라우저의 로그인 정보는 지운다 */
export function useLogout() {
  const signOut = useAuthStore((s) => s.signOut);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const refreshToken = tokenStore.getRefreshToken();
      if (refreshToken) await authApi.logout(refreshToken);
    },
    onSettled: () => {
      tokenStore.clear();
      signOut();
      queryClient.clear(); // 이전 사용자의 캐시 데이터 삭제
    },
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 모든 기기 로그아웃 */
export function useLogoutAll() {
  const signOut = useAuthStore((s) => s.signOut);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authApi.logoutAll(),
    onSuccess: () => {
      tokenStore.clear();
      signOut();
      queryClient.clear();
    },
  });
}
