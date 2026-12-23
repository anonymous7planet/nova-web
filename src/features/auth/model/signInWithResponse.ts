/**
 * 로그인 응답(토큰 + 사용자 정보)으로 로그인 상태를 만든다.
 *
 * 로그인과 회원가입 모두 같은 응답(`UserAuthDto.LoginResponse`)을 주므로 함께 쓴다.
 * - 토큰: `tokenStore` (access 는 메모리, refresh 는 localStorage)
 * - 사용자 정보: `useAuthStore`
 *
 * @example
 * const response = await signupApi.signup(request);
 * signInWithResponse(response);
 */
import { tokenStore } from '@/shared/auth/tokenStore';
import { useAuthStore } from './authStore';
import type { LoginResponse } from './types';

export function signInWithResponse({ tokenInfo, ...user }: LoginResponse): void {
  tokenStore.setTokens(tokenInfo);
  useAuthStore.getState().signIn(user);
}
