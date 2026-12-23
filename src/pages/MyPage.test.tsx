import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { useAuthStore } from '@/features/auth';
import { tokenStore } from '@/shared/auth/tokenStore';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { useDialogStore } from '@/shared/ui/dialog/dialogStore';
import { fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import MyPage from './MyPage';

function renderMyPage() {
  return renderWithProviders(
    <>
      <Routes>
        <Route path="/me" element={<MyPage />} />
        <Route path="/login" element={<p>로그인 화면</p>} />
      </Routes>
      <DialogHost />
    </>,
    { route: '/me' },
  );
}

describe('MyPage', () => {
  beforeEach(() => {
    useDialogStore.setState({ queue: [] });
    // jsdom 은 <dialog> 의 showModal/close 를 지원하지 않는다
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
      this.open = true;
    };
    HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
      this.open = false;
    };
    useAuthStore.setState({
      user: { email: 'hong@nova.com', name: '홍길동', gender: 'M' },
      status: 'authenticated',
    });
    tokenStore.setTokens(tokenInfo());
  });

  it('서버 내 정보(닉네임·이메일·이름·휴대폰·생년월일·성별·거주지)를 보여 준다', async () => {
    renderMyPage();
    expect(screen.getByRole('heading', { name: '내 정보' })).toBeInTheDocument();
    expect(await screen.findByText('길동이')).toBeInTheDocument();
    expect(screen.getByText('hong@nova.com')).toBeInTheDocument();
    expect(screen.getByText('홍길동')).toBeInTheDocument();
    expect(screen.getByText('010-1234-5678')).toBeInTheDocument();
    expect(screen.getByText('1990-01-01')).toBeInTheDocument();
    expect(screen.getByText('남성')).toBeInTheDocument();
    expect(screen.getByText('서울특별시 강남구')).toBeInTheDocument();
  });

  it('내 사진 3장을 보여 주고, 첫 장에 대표 표시를 한다', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:photo');
    URL.revokeObjectURL = vi.fn();
    renderMyPage();
    const photos = await screen.findAllByRole('img', { hidden: true });
    expect(photos).toHaveLength(3);
    expect(screen.getByText('대표')).toBeInTheDocument();
    await waitFor(() => expect(photos[0]).toHaveAttribute('src', 'blob:photo'));
  });

  it('프로필 수정·사진 관리·비밀번호 변경·탈퇴 링크가 있다', async () => {
    renderMyPage();
    await screen.findByText('길동이');
    expect(screen.getByRole('link', { name: '프로필 수정' })).toHaveAttribute('href', '/me/edit');
    expect(screen.getByRole('link', { name: '사진 관리' })).toHaveAttribute('href', '/me/photos');
    expect(screen.getByRole('link', { name: '비밀번호 변경' })).toHaveAttribute(
      'href',
      '/me/password',
    );
    expect(screen.getByRole('link', { name: '회원 탈퇴' })).toHaveAttribute('href', '/me/withdraw');
  });

  it('내 정보를 못 받으면 다시 시도 버튼을 보여 준다', async () => {
    server.use(
      http.get('*/api/auth/v1/members/me', () =>
        HttpResponse.json(fail({ code: 'AUTH-404-01', message: '존재하지 않는 회원입니다.' }), {
          status: 404,
        }),
      ),
    );
    renderMyPage();
    expect(await screen.findByRole('button', { name: '다시 시도' })).toBeInTheDocument();
  });

  it('로그아웃하면 로그인 정보를 지우고 로그인 화면으로 간다', async () => {
    const { user } = renderMyPage();
    await user.click(screen.getByRole('button', { name: '로그아웃' }));

    expect(await screen.findByText('로그인 화면')).toBeInTheDocument();
    expect(useAuthStore.getState().status).toBe('unauthenticated');
    expect(tokenStore.getRefreshToken()).toBeNull();
  });

  it('모든 기기 로그아웃: 확인 창에서 취소하면 요청하지 않는다', async () => {
    let called = false;
    server.use(
      http.post('*/api/auth/v1/logout/all', () => {
        called = true;
        return HttpResponse.json(ok(null));
      }),
    );
    const { user } = renderMyPage();
    await user.click(screen.getByRole('button', { name: '모든 기기에서 로그아웃' }));
    expect(await screen.findByText('모든 기기에서 로그아웃할까요?')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '취소' }));

    expect(called).toBe(false);
    expect(useAuthStore.getState().status).toBe('authenticated');
  });

  it('모든 기기 로그아웃: 확인하면 서버에 요청하고 로그인 화면으로 간다', async () => {
    const { user } = renderMyPage();
    await user.click(screen.getByRole('button', { name: '모든 기기에서 로그아웃' }));
    await user.click(await screen.findByRole('button', { name: '확인' }));

    expect(await screen.findByText('로그인 화면')).toBeInTheDocument();
    await waitFor(() => expect(useAuthStore.getState().status).toBe('unauthenticated'));
    expect(tokenStore.getRefreshToken()).toBeNull();
  });
});
