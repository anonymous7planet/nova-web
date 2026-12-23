/**
 * 완료 안내 테스트: 프로필 저장·비밀번호 변경·탈퇴가 끝나면
 * 확인 창이 아니라 토스트(잠깐 떴다 사라지는 알림)로 알리고 다음 화면으로 간다.
 *
 * 폼은 기능 폴더에서 따로 테스트하므로, 여기서는 "성공" 버튼으로 흉내 낸다.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { toast } from 'sonner';
import { useDialogStore } from '@/shared/ui/dialog/dialogStore';
import { createQueryClient } from '@/app/queryClient';
import PasswordChangePage from './PasswordChangePage';
import ProfileEditPage from './ProfileEditPage';
import WithdrawPage from './WithdrawPage';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

// vi.mock 은 파일 맨 위로 끌어올려지므로 가짜 폼도 vi.hoisted 로 먼저 만든다
const { FakeForm } = vi.hoisted(() => ({
  FakeForm: ({ onSuccess }: { onSuccess: () => void }) => (
    <button type="button" onClick={onSuccess}>
      성공
    </button>
  ),
}));
vi.mock('@/features/profile', () => ({
  useMyInfo: () => ({ data: {}, isPending: false, isError: false, refetch: vi.fn() }),
  ProfileEditForm: FakeForm,
}));
vi.mock('@/features/account', () => ({
  PasswordChangeForm: FakeForm,
  WithdrawForm: FakeForm,
}));

function renderAt(path: string, element: React.ReactNode) {
  const router = createMemoryRouter(
    [
      { path, element },
      { path: '/me', element: <p>내 정보 화면</p> },
      { path: '/login', element: <p>로그인 화면</p> },
    ],
    { initialEntries: [path] },
  );
  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

describe('완료 안내는 토스트로 보여 준다', () => {
  afterEach(() => vi.mocked(toast.success).mockClear());

  it.each([
    ['/me/edit', <ProfileEditPage key="edit" />, '프로필을 저장했습니다.', '내 정보 화면'],
    [
      '/me/password',
      <PasswordChangePage key="password" />,
      '비밀번호를 변경했습니다. 다른 기기에서는 다시 로그인해야 합니다.',
      '내 정보 화면',
    ],
    [
      '/me/withdraw',
      <WithdrawPage key="withdraw" />,
      '탈퇴가 완료되었습니다. 이용해 주셔서 감사합니다.',
      '로그인 화면',
    ],
  ])('%s', async (path, element, message, nextScreen) => {
    renderAt(path, element);
    await userEvent.click(screen.getByRole('button', { name: '성공' }));

    expect(await screen.findByText(nextScreen)).toBeInTheDocument();
    expect(toast.success).toHaveBeenCalledWith(message);
    // 버튼을 눌러야 닫히는 확인 창은 띄우지 않는다
    expect(useDialogStore.getState().queue).toHaveLength(0);
  });
});
