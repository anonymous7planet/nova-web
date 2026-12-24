/**
 * "이메일 저장" 기능: 로그인에 성공한 이메일을 이 기기에 기억해 다음 로그인 때 채워 준다.
 *
 * - 사용자가 "이메일 저장"을 체크했을 때만 저장한다
 * - 체크를 풀고 로그인하면 저장된 이메일을 지운다
 * - 이메일만 저장한다. ⚠️ 비밀번호는 절대 저장하지 않는다
 *
 * @example
 * savedEmail.get();              // 'hong@nova.com' | null
 * savedEmail.save('hong@nova.com');
 * savedEmail.clear();
 */
import { localStore } from '@/shared/utils/storage';

/** localStorage 키 (실제 키: `{STORAGE_PREFIX}auth.savedEmail`, 예: `nova-web:auth.savedEmail`) */
export const SAVED_EMAIL_KEY = 'auth.savedEmail';

export const savedEmail = {
  get: (): string | null => localStore.get<string>(SAVED_EMAIL_KEY),
  save: (email: string) => localStore.set(SAVED_EMAIL_KEY, email.trim()),
  clear: () => localStore.remove(SAVED_EMAIL_KEY),
};
