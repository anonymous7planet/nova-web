import { screen, waitFor } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { tokenStore } from '@/shared/auth/tokenStore';
import { API } from '@/test/msw/handlers';
import { fail } from '@/test/msw/fixtures';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import { useAuthStore } from '../model/authStore';
import { LoginForm } from './LoginForm';

describe('LoginForm', () => {
  beforeEach(() => useAuthStore.setState({ user: null, status: 'unauthenticated' }));

  it('입력하지 않고 제출하면 번역된 오류 문구를 보여 준다', async () => {
    const { user } = renderWithProviders(<LoginForm />);
    await user.click(screen.getByRole('button', { name: '로그인' }));
    expect(await screen.findAllByText('필수 입력 항목입니다.')).toHaveLength(2);
  });

  it('로그인 성공: 토큰과 사용자 정보를 저장하고 onSuccess 를 부른다', async () => {
    const onSuccess = vi.fn();
    const { user } = renderWithProviders(<LoginForm onSuccess={onSuccess} />);

    await user.type(screen.getByLabelText(/이메일/), 'user@nova.com');
    await user.type(screen.getByLabelText(/비밀번호/), 'password1!');
    await user.click(screen.getByRole('button', { name: '로그인' }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(tokenStore.getAccessToken()).toBe('access-1');
    expect(useAuthStore.getState()).toMatchObject({
      status: 'authenticated',
      user: { email: 'user@nova.com', name: '홍길동', gender: 'M' },
    });
  });

  it('서버 입력 오류(violations)를 입력칸 아래에 보여 준다', async () => {
    server.use(
      mock.post(API('/api/auth/v1/login'), () =>
        HttpResponse.json(
          fail({
            code: 'COMMON-400-01',
            violations: [{ field: 'email', message: '가입되지 않은 이메일입니다.' }],
          }),
          { status: 400 },
        ),
      ),
    );
    const { user } = renderWithProviders(<LoginForm />);
    await user.type(screen.getByLabelText(/이메일/), 'none@nova.com');
    await user.type(screen.getByLabelText(/비밀번호/), 'password1!');
    await user.click(screen.getByRole('button', { name: '로그인' }));

    expect(await screen.findByText('가입되지 않은 이메일입니다.')).toBeInTheDocument();
    expect(useAuthStore.getState().status).toBe('unauthenticated');
  });
});
