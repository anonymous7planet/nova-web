import { screen, waitFor } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { API } from '@/test/msw/handlers';
import { fail, ok } from '@/test/msw/fixtures';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import { SignupForm } from './SignupForm';

const CODE_URL = API('/api/auth/v1/signup/email/code');
const VERIFY_URL = API('/api/auth/v1/signup/email/verify');

const emailInput = () => screen.getByLabelText(/^이메일\s*\*/);
const requestButton = () => screen.getByRole('button', { name: '인증번호 받기' });

async function sendCode(user: UserEvent, email = 'new@nova.com') {
  await user.type(emailInput(), email);
  await user.click(requestButton());
  return screen.findByLabelText(/^인증번호/);
}

describe('회원가입 이메일 인증', () => {
  it('인증하지 않고 다음으로 가면 "이메일 인증을 해 주세요."', async () => {
    const { user } = renderWithProviders(<SignupForm />);
    await user.click(screen.getByRole('button', { name: '다음' }));
    expect(await screen.findByText('이메일 인증을 해 주세요.')).toBeInTheDocument();
  });

  it('이메일 형식이 틀리면 인증번호를 요청하지 않는다', async () => {
    let called = false;
    server.use(
      http.post(CODE_URL, () => {
        called = true;
        return HttpResponse.json(ok(null));
      }),
    );
    const { user } = renderWithProviders(<SignupForm />);
    await user.type(emailInput(), 'wrong');
    await user.click(requestButton());

    expect(await screen.findByText('이메일 형식이 올바르지 않습니다.')).toBeInTheDocument();
    expect(called).toBe(false);
  });

  it('인증번호를 보내면 받은 이메일·남은 시간·다시 받기 대기를 보여 준다', async () => {
    let sent: unknown;
    server.use(
      http.post(CODE_URL, async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json(ok(null));
      }),
    );
    const { user } = renderWithProviders(<SignupForm />);
    await sendCode(user, ' new@nova.com ');

    expect(sent).toEqual({ body: { email: 'new@nova.com' } });
    expect(screen.getByText(/new@nova.com\(으\)로 인증번호를 보냈습니다/)).toBeInTheDocument();
    expect(screen.getByText(/남은 시간 [45]:\d\d/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /초 뒤 다시 받기/ })).toBeDisabled();
  });

  it('이미 가입한 이메일(AUTH-409-01)이면 이메일 칸에 서버 문구를 보여 준다', async () => {
    server.use(
      http.post(CODE_URL, () =>
        HttpResponse.json(fail({ code: 'AUTH-409-01', message: '이미 가입된 이메일입니다.' }), {
          status: 409,
        }),
      ),
    );
    const { user } = renderWithProviders(<SignupForm />);
    await user.type(emailInput(), 'old@nova.com');
    await user.click(requestButton());

    expect(await screen.findByText('이미 가입된 이메일입니다.')).toBeInTheDocument();
    expect(emailInput()).toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByLabelText(/^인증번호/)).not.toBeInTheDocument();
  });

  it('번호 형식이 틀리면 서버에 보내지 않고, 틀린 번호(AUTH-400-04)는 서버 문구를 보여 준다', async () => {
    const { user } = renderWithProviders(<SignupForm />);
    const codeInput = await sendCode(user);

    await user.type(codeInput, '12a');
    await user.click(screen.getByRole('button', { name: '확인' }));
    expect(await screen.findByText('인증번호는 숫자 6자리입니다.')).toBeInTheDocument();

    await user.clear(codeInput);
    await user.type(codeInput, '000000{Enter}');
    expect(await screen.findByText('인증번호가 올바르지 않습니다.')).toBeInTheDocument();
    // Enter 는 다음 단계로 가지 않는다
    expect(screen.getByText('1. 계정 정보')).toHaveAttribute('aria-current', 'step');
  });

  it('맞는 번호면 인증 완료, 이메일을 바꾸면 처음부터 다시 인증한다', async () => {
    let verified: unknown;
    server.use(
      http.post(VERIFY_URL, async ({ request }) => {
        verified = await request.json();
        return HttpResponse.json(ok({ emailVerificationToken: 'token-1' }));
      }),
    );
    const { user } = renderWithProviders(<SignupForm />);
    const codeInput = await sendCode(user);
    await user.type(codeInput, '123456');
    await user.click(screen.getByRole('button', { name: '확인' }));

    expect(await screen.findByText(/이메일 인증 완료/)).toBeInTheDocument();
    expect(verified).toEqual({ body: { email: 'new@nova.com', code: '123456' } });

    await user.type(emailInput(), 'x');
    await waitFor(() => expect(screen.queryByText(/이메일 인증 완료/)).not.toBeInTheDocument());
    expect(requestButton()).toBeEnabled();
    expect(screen.queryByLabelText(/^인증번호/)).not.toBeInTheDocument();
  });

  it('가입이 마감됐으면(AUTH-409-06) 이메일 인증 칸에 서버 문구를 보여 준다', async () => {
    server.use(
      http.post(CODE_URL, () =>
        HttpResponse.json(
          fail({ code: 'AUTH-409-06', message: '오늘 가입할 수 있는 인원이 모두 찼습니다.' }),
          { status: 409 },
        ),
      ),
    );
    const { user } = renderWithProviders(<SignupForm />);
    await user.type(emailInput(), 'new@nova.com');
    await user.click(requestButton());

    expect(
      await screen.findByText('오늘 가입할 수 있는 인원이 모두 찼습니다.'),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText(/^인증번호/)).not.toBeInTheDocument();
  });
});
