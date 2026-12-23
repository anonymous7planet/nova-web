/**
 * 로그인 전 화면(로그인·회원가입·이메일 찾기·비밀번호 찾기)의 공통 틀
 *
 * - 화면 내용 아래에 작은 언어 선택을 둔다 (로그인 전에는 설정 화면에 갈 수 없으므로)
 * - 상단 바 버튼은 router.tsx 의 `handle.hideHeaderActions` 로 숨긴다
 *
 * 언어 처음 값: 저장된 선택 → 브라우저(시스템) 언어 → 지원하지 않으면 기본 언어(VITE_DEFAULT_LANGUAGE, ko)
 */
import { Outlet } from 'react-router';
import { LanguageSelect } from '@/shared/ui/LanguageSelect';

export function AuthLayout() {
  return (
    <div className="flex flex-col gap-6">
      <Outlet />
      <div className="flex justify-center">
        <LanguageSelect className="h-9 border-transparent bg-transparent text-muted-foreground" />
      </div>
    </div>
  );
}
