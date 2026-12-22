import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { useAuthStore } from '@/features/auth';
import { tokenStore } from '@/shared/auth/tokenStore';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { useDialogStore } from '@/shared/ui/dialog/dialogStore';
import { ok, tokenInfo } from '@/test/msw/fixtures';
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

  it('로그인할 때 받은 이메일·이름·성별을 보여 준다', () => {
    renderMyPage();
    expect(screen.getByRole('heading', { name: '내 정보' })).toBeInTheDocument();
    expect(screen.getAllByText('hong@nova.com').length).toBeGreaterThan(0);
    expect(screen.getAllByText('홍길동').length).toBeGreaterThan(0);
    expect(screen.getByText('남성')).toBeInTheDocument();
  });

  it('정보 변경(/me/edit) 링크가 있다', () => {
    renderMyPage();
    expect(screen.getByRole('link', { name: '정보 변경' })).toHaveAttribute('href', '/me/edit');
  });

  it('성별이 없으면 - 로 보여 준다', () => {
    useAuthStore.setState({ user: { email: 'a@b.com', name: '김', gender: null } });
    renderMyPage();
    expect(screen.getByText('-')).toBeInTheDocument();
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
