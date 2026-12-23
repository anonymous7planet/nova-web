import { screen, waitFor } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { savedEmail } from '@/features/auth';
import FindEmailPage from '@/pages/FindEmailPage';
import ResetPasswordPage from '@/pages/ResetPasswordPage';
import { API } from '@/test/msw/handlers';
import { fail, ok } from '@/test/msw/fixtures';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import { toFindEmailRequest, toPasswordResetRequest } from './model/schema';

describe('toFindEmailRequest', () => {
  it('이름은 앞뒤 공백을 지우고 휴대폰은 숫자만 보낸다', () => {
    expect(toFindEmailRequest({ name: ' 홍길동 ', phoneNumber: '010-1234-5678' })).toEqual({
      name: '홍길동',
      phoneNumber: '01012345678',
    });
  });
});

describe('이메일 찾기 화면', () => {
  it('입력하지 않고 제출하면 필수 오류를 보여 준다', async () => {
    const { user } = renderWithProviders(<FindEmailPage />);
    await user.click(screen.getByRole('button', { name: '이메일 찾기' }));
    expect(await screen.findAllByText('필수 입력 항목입니다.')).toHaveLength(2);
  });

  it('찾으면 가려진 이메일과 로그인·비밀번호 찾기 버튼을 보여 준다', async () => {
    let sent: unknown;
    server.use(
      http.post(API('/api/auth/v1/members/find-email'), async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json(ok({ maskedEmail: 'ho*****@nova.com' }));
      }),
    );
    const { user } = renderWithProviders(<FindEmailPage />);
    await user.type(screen.getByLabelText(/이름/), '홍길동');
    await user.type(screen.getByLabelText(/휴대폰/), '010-1234-5678');
    await user.click(screen.getByRole('button', { name: '이메일 찾기' }));

    expect(await screen.findByText('ho*****@nova.com')).toBeInTheDocument();
    expect(sent).toEqual({ body: { name: '홍길동', phoneNumber: '01012345678' } });
    expect(screen.getByRole('link', { name: '로그인' })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: '비밀번호 찾기' })).toHaveAttribute(
      'href',
      '/reset-password',
    );
  });

  it('일치하는 회원이 없으면(서버 오류) 결과를 보여 주지 않는다', async () => {
    server.use(
      http.post(API('/api/auth/v1/members/find-email'), () =>
        HttpResponse.json(fail({ code: 'AUTH-404-01', message: '회원 정보가 없습니다.' }), {
          status: 404,
        }),
      ),
    );
    const { user } = renderWithProviders(<FindEmailPage />);
    await user.type(screen.getByLabelText(/이름/), '홍길동');
    await user.type(screen.getByLabelText(/휴대폰/), '010-1234-5678');
    await user.click(screen.getByRole('button', { name: '이메일 찾기' }));

    await waitFor(() => expect(screen.getByRole('button', { name: '이메일 찾기' })).toBeEnabled());
    expect(screen.queryByText('가입한 이메일입니다.')).not.toBeInTheDocument();
  });
});

describe('toPasswordResetRequest', () => {
  it('이메일·인증번호 앞뒤 공백을 지운다 (비밀번호는 그대로)', () => {
    expect(
      toPasswordResetRequest(' hong@nova.com ', {
        code: ' 123456 ',
        newPassword: ' Pass1234! ',
        newPasswordConfirm: ' Pass1234! ',
      }),
    ).toEqual({
      email: 'hong@nova.com',
      code: '123456',
      newPassword: ' Pass1234! ',
      newPasswordConfirm: ' Pass1234! ',
    });
  });
});

describe('비밀번호 찾기 화면', () => {
  beforeEach(() => savedEmail.clear());

  /** ① 이메일을 넣고 인증번호를 받아 ② 단계로 간다 */
  async function goToCodeStep(user: UserEvent, email = 'hong@nova.com') {
    await user.type(screen.getByLabelText(/이메일/), email);
    await user.click(screen.getByRole('button', { name: '인증번호 받기' }));
    await screen.findByLabelText(/인증번호/);
  }

  /** ② 단계 입력 */
  async function fillReset(user: UserEvent, code: string, password = 'NewPass1!') {
    await user.type(screen.getByLabelText(/인증번호/), code);
    await user.type(screen.getByLabelText(/^새 비밀번호\s*\*/), password);
    await user.type(screen.getByLabelText(/새 비밀번호 확인/), password);
    await user.click(screen.getByRole('button', { name: '비밀번호 바꾸기' }));
  }

  it('이메일 형식이 아니면 오류를 보여 준다', async () => {
    const { user } = renderWithProviders(<ResetPasswordPage />);
    await user.type(screen.getByLabelText(/이메일/), 'not-email');
    await user.click(screen.getByRole('button', { name: '인증번호 받기' }));
    expect(await screen.findByText('이메일 형식이 올바르지 않습니다.')).toBeInTheDocument();
  });

  it('"이메일 저장"으로 기억한 이메일을 미리 채운다', () => {
    savedEmail.save('saved@nova.com');
    renderWithProviders(<ResetPasswordPage />);
    expect(screen.getByLabelText(/이메일/)).toHaveValue('saved@nova.com');
  });

  it('인증번호를 요청하면 가입 여부와 상관없는 같은 안내와 남은 시간·다시 받기 대기를 보여 준다', async () => {
    let sent: unknown;
    server.use(
      http.post(API('/api/auth/v1/password/reset/code'), async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json(ok(null));
      }),
    );
    const { user } = renderWithProviders(<ResetPasswordPage />);
    await goToCodeStep(user, ' hong@nova.com ');

    expect(sent).toEqual({ body: { email: 'hong@nova.com' } });
    expect(screen.getByText('hong@nova.com')).toBeInTheDocument();
    expect(screen.getByText(/가입한 이메일이면 인증번호를 보냈습니다/)).toBeInTheDocument();
    expect(screen.getByText(/남은 시간 [45]:\d\d/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /초 뒤 다시 받기/ })).toBeDisabled();
  });

  it('요청이 너무 잦으면(AUTH-429-01) 이메일 칸 아래에 서버 문구를 보여 주고 다음 단계로 가지 않는다', async () => {
    server.use(
      http.post(API('/api/auth/v1/password/reset/code'), () =>
        HttpResponse.json(fail({ code: 'AUTH-429-01', message: '잠시 후 다시 요청해 주세요.' }), {
          status: 429,
        }),
      ),
    );
    const { user } = renderWithProviders(<ResetPasswordPage />);
    await user.type(screen.getByLabelText(/이메일/), 'hong@nova.com');
    await user.click(screen.getByRole('button', { name: '인증번호 받기' }));

    expect(await screen.findByText('잠시 후 다시 요청해 주세요.')).toBeInTheDocument();
    expect(screen.queryByLabelText(/인증번호/)).not.toBeInTheDocument();
  });

  it('인증번호가 숫자 6자리가 아니거나 새 비밀번호가 서로 다르면 칸 아래에 알려 준다', async () => {
    const { user } = renderWithProviders(<ResetPasswordPage />);
    await goToCodeStep(user);
    await user.type(screen.getByLabelText(/인증번호/), '12ab');
    await user.type(screen.getByLabelText(/^새 비밀번호\s*\*/), 'NewPass1!');
    await user.type(screen.getByLabelText(/새 비밀번호 확인/), 'Other1234!');
    await user.click(screen.getByRole('button', { name: '비밀번호 바꾸기' }));

    expect(await screen.findByText('인증번호는 숫자 6자리입니다.')).toBeInTheDocument();
    expect(screen.getByText('새 비밀번호가 서로 다릅니다.')).toBeInTheDocument();
  });

  it('인증번호가 틀리면(AUTH-400-04) 인증번호 칸 아래에 서버 문구를 보여 준다', async () => {
    const { user } = renderWithProviders(<ResetPasswordPage />);
    await goToCodeStep(user);
    await fillReset(user, '000000');
    expect(await screen.findByText('인증번호가 올바르지 않습니다.')).toBeInTheDocument();
    expect(screen.getByLabelText(/인증번호/)).toHaveAttribute('aria-invalid', 'true');
  });

  it('만료되면(AUTH-400-05) 인증번호 칸에 알리고 남은 시간 대신 만료 안내를 보여 준다', async () => {
    server.use(
      http.post(API('/api/auth/v1/password/reset'), () =>
        HttpResponse.json(fail({ code: 'AUTH-400-05', message: '인증번호가 만료되었습니다.' }), {
          status: 400,
        }),
      ),
    );
    const { user } = renderWithProviders(<ResetPasswordPage />);
    await goToCodeStep(user);
    await fillReset(user, '123456');
    expect(await screen.findByText('인증번호가 만료되었습니다.')).toBeInTheDocument();
    expect(
      screen.getByText('인증번호 유효 시간이 지났습니다. 다시 받아 주세요.'),
    ).toBeInTheDocument();
  });

  it('예전과 같은 비밀번호면(AUTH-400-07) 새 비밀번호 칸에 보여 준다', async () => {
    server.use(
      http.post(API('/api/auth/v1/password/reset'), () =>
        HttpResponse.json(
          fail({ code: 'AUTH-400-07', message: '기존과 다른 비밀번호를 입력해주세요.' }),
          { status: 400 },
        ),
      ),
    );
    const { user } = renderWithProviders(<ResetPasswordPage />);
    await goToCodeStep(user);
    await fillReset(user, '123456');
    expect(await screen.findByText('기존과 다른 비밀번호를 입력해주세요.')).toBeInTheDocument();
    expect(screen.getByLabelText(/^새 비밀번호\s*\*/)).toHaveAttribute('aria-invalid', 'true');
  });

  it('성공하면 서버에 이메일·인증번호·새 비밀번호를 보내고 로그인 화면으로 간다', async () => {
    let sent: unknown;
    server.use(
      http.post(API('/api/auth/v1/password/reset'), async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json(ok(null));
      }),
    );
    const { user } = renderWithProviders(
      <Routes>
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/login" element={<p>로그인 화면</p>} />
      </Routes>,
      { route: '/reset-password' },
    );
    await goToCodeStep(user);
    await fillReset(user, '123456');

    expect(await screen.findByText('로그인 화면')).toBeInTheDocument();
    expect(sent).toEqual({
      body: {
        email: 'hong@nova.com',
        code: '123456',
        newPassword: 'NewPass1!',
        newPasswordConfirm: 'NewPass1!',
      },
    });
  });

  it('"이메일 다시 입력"을 누르면 ① 단계로 돌아가고 마지막 이메일을 채운다', async () => {
    const { user } = renderWithProviders(<ResetPasswordPage />);
    await goToCodeStep(user, 'first@nova.com');
    await user.click(screen.getByRole('button', { name: '이메일 다시 입력' }));
    expect(screen.getByLabelText(/이메일/)).toHaveValue('first@nova.com');
  });
});
