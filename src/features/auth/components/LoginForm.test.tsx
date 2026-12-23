import { screen, waitFor } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { tokenStore } from '@/shared/auth/tokenStore';
import { API } from '@/test/msw/handlers';
import { fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import { useAuthStore } from '../model/authStore';
import { savedEmail } from '../model/savedEmail';
import { LoginForm } from './LoginForm';

// "이메일 저장" 체크박스·"비밀번호 보기" 버튼과 겹치지 않게 입력칸만 찾는다
const emailInput = () => screen.getByRole('textbox', { name: /이메일/ });
const passwordInput = () => screen.getByLabelText(/비밀번호/, { selector: 'input' });

describe('LoginForm', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, status: 'unauthenticated' });
    savedEmail.clear();
  });

  it('입력하지 않고 제출하면 번역된 오류 문구를 보여 준다', async () => {
    const { user } = renderWithProviders(<LoginForm />);
    await user.click(screen.getByRole('button', { name: '로그인' }));
    expect(await screen.findAllByText('필수 입력 항목입니다.')).toHaveLength(2);
  });

  it('로그인 성공: 토큰과 사용자 정보를 저장하고 onSuccess 를 부른다', async () => {
    const onSuccess = vi.fn();
    const { user } = renderWithProviders(<LoginForm onSuccess={onSuccess} />);

    await user.type(emailInput(), 'user@nova.com');
    await user.type(passwordInput(), 'password1!');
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
    await user.type(emailInput(), 'none@nova.com');
    await user.type(passwordInput(), 'password1!');
    await user.click(screen.getByRole('button', { name: '로그인' }));

    expect(await screen.findByText('가입되지 않은 이메일입니다.')).toBeInTheDocument();
    expect(useAuthStore.getState().status).toBe('unauthenticated');
  });

  it('비밀번호 보기 버튼을 누르면 글자로 보이고, 다시 누르면 숨긴다', async () => {
    const { user } = renderWithProviders(<LoginForm />);
    const toggle = screen.getByRole('button', { name: '비밀번호 보기' });
    expect(passwordInput()).toHaveAttribute('type', 'password');

    await user.click(toggle);
    expect(passwordInput()).toHaveAttribute('type', 'text');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');

    await user.click(toggle);
    expect(passwordInput()).toHaveAttribute('type', 'password');
  });

  it('이메일 저장을 체크하고 로그인하면 이메일을 기억하고, 서버에는 보내지 않는다', async () => {
    let sent: unknown;
    server.use(
      mock.post(API('/api/auth/v1/login'), async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json(
          ok({ email: 'user@nova.com', name: '홍길동', gender: 'M', tokenInfo: tokenInfo() }),
        );
      }),
    );
    const onSuccess = vi.fn();
    const { user } = renderWithProviders(<LoginForm onSuccess={onSuccess} />);
    await user.type(emailInput(), 'user@nova.com');
    await user.type(passwordInput(), 'password1!');
    await user.click(screen.getByRole('checkbox', { name: '이메일 저장' }));
    await user.click(screen.getByRole('button', { name: '로그인' }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(savedEmail.get()).toBe('user@nova.com');
    expect(sent).toEqual({ body: { email: 'user@nova.com', password: 'password1!' } });
  });

  it('저장된 이메일이 있으면 미리 채우고 체크해 둔다', () => {
    savedEmail.save('saved@nova.com');
    renderWithProviders(<LoginForm />);
    expect(emailInput()).toHaveValue('saved@nova.com');
    expect(screen.getByRole('checkbox', { name: '이메일 저장' })).toBeChecked();
  });

  it('체크를 풀고 로그인하면 저장된 이메일을 지운다', async () => {
    savedEmail.save('user@nova.com');
    const onSuccess = vi.fn();
    const { user } = renderWithProviders(<LoginForm onSuccess={onSuccess} />);
    await user.click(screen.getByRole('checkbox', { name: '이메일 저장' }));
    await user.type(passwordInput(), 'password1!');
    await user.click(screen.getByRole('button', { name: '로그인' }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(savedEmail.get()).toBeNull();
  });

  it('로그인에 실패하면 이메일을 저장하지 않는다', async () => {
    server.use(
      mock.post(API('/api/auth/v1/login'), () =>
        HttpResponse.json(fail({ code: 'AUTH-401-01' }), { status: 401 }),
      ),
    );
    const { user } = renderWithProviders(<LoginForm />);
    await user.type(emailInput(), 'user@nova.com');
    await user.type(passwordInput(), 'wrong1!');
    await user.click(screen.getByRole('checkbox', { name: '이메일 저장' }));
    await user.click(screen.getByRole('button', { name: '로그인' }));

    await waitFor(() => expect(screen.getByRole('button', { name: '로그인' })).toBeEnabled());
    expect(savedEmail.get()).toBeNull();
  });

  it('로그인 성공 직후 폼이 화면에서 사라져도 이메일을 저장한다', async () => {
    // LoginPage 처럼 로그인되면 폼 대신 다른 화면을 그리는 경우
    function Page() {
      const status = useAuthStore((s) => s.status);
      return status === 'authenticated' ? <p>홈</p> : <LoginForm />;
    }
    const { user } = renderWithProviders(<Page />);
    await user.type(emailInput(), 'user@nova.com');
    await user.type(passwordInput(), 'password1!');
    await user.click(screen.getByRole('checkbox', { name: '이메일 저장' }));
    await user.click(screen.getByRole('button', { name: '로그인' }));

    expect(await screen.findByText('홈')).toBeInTheDocument();
    await waitFor(() => expect(savedEmail.get()).toBe('user@nova.com'));
  });

  it.each([
    ['AUTH-400-03', 400, '아이디 또는 비밀번호가 올바르지 않습니다.'],
    ['AUTH-410-01', 410, '이미 탈퇴한 회원입니다.'],
  ])('%s 는 확인 창 대신 폼 안에 서버 문구로 보여 준다', async (code, status, message) => {
    server.use(
      mock.post(API('/api/auth/v1/login'), () =>
        HttpResponse.json(fail({ code, message }), { status }),
      ),
    );
    const { user } = renderWithProviders(<LoginForm />);
    await user.type(emailInput(), 'user@nova.com');
    await user.type(passwordInput(), 'password1!');
    await user.click(screen.getByRole('button', { name: '로그인' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(screen.queryByRole('link', { name: '비밀번호 찾기' })).not.toBeInTheDocument();
  });

  it('계정이 잠기면(AUTH-423-01) 비밀번호 찾기 링크를 함께 보여 준다', async () => {
    server.use(
      mock.post(API('/api/auth/v1/login'), () =>
        HttpResponse.json(
          fail({ code: 'AUTH-423-01', message: '로그인 시도 횟수를 초과하여 계정이 잠겼습니다.' }),
          { status: 423 },
        ),
      ),
    );
    const { user } = renderWithProviders(<LoginForm />);
    await user.type(emailInput(), 'user@nova.com');
    await user.type(passwordInput(), 'password1!');
    await user.click(screen.getByRole('button', { name: '로그인' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('계정이 잠겼습니다');
    expect(screen.getByRole('link', { name: '비밀번호 찾기' })).toHaveAttribute(
      'href',
      '/reset-password',
    );
  });
});
