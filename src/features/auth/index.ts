/**
 * 인증 기능 (공개 API)
 *
 * 다른 기능·화면은 이 파일에서 내보낸 것만 쓴다. (기능 내부 폴더를 직접 import 하지 않는다)
 */
export { authApi, AUTH_API } from './api/authApi';
export { LoginForm } from './components/LoginForm';
export { RequireAuth } from './components/RequireAuth';
export { useLogin, useLogout, useLogoutAll } from './hooks/useAuth';
export { useAuthBootstrap } from './hooks/useAuthBootstrap';
export { useAuthStore, type AuthStatus } from './model/authStore';
export { savedEmail } from './model/savedEmail';
export { signInWithResponse } from './model/signInWithResponse';
export {
  GenderCode,
  type AuthUser,
  type Gender,
  type LoginRequest,
  type LoginResponse,
} from './model/types';
