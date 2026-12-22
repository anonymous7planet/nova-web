import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { savedEmail } from '@/features/auth';
import FindEmailPage from '@/pages/FindEmailPage';
import ResetPasswordPage from '@/pages/ResetPasswordPage';
import { API } from '@/test/msw/handlers';
import { fail, ok } from '@/test/msw/fixtures';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import { toFindEmailRequest } from './model/schema';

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
      http.post(API('/api/auth/v1/member/public/find-email'), async ({ request }) => {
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
      http.post(API('/api/auth/v1/member/public/find-email'), () =>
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

describe('비밀번호 찾기 화면', () => {
  beforeEach(() => savedEmail.clear());

  it('이메일 형식이 아니면 오류를 보여 준다', async () => {
    const { user } = renderWithProviders(<ResetPasswordPage />);
    await user.type(screen.getByLabelText(/이메일/), 'not-email');
    await user.click(screen.getByRole('button', { name: '재설정 메일 받기' }));
    expect(await screen.findByText('이메일 형식이 올바르지 않습니다.')).toBeInTheDocument();
  });

  it('요청하면 가입 여부와 상관없는 같은 안내를 보여 준다', async () => {
    let sent: unknown;
    server.use(
      http.post(API('/api/auth/v1/member/public/password-reset'), async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json(ok(null));
      }),
    );
    const { user } = renderWithProviders(<ResetPasswordPage />);
    await user.type(screen.getByLabelText(/이메일/), 'hong@nova.com');
    await user.click(screen.getByRole('button', { name: '재설정 메일 받기' }));

    expect(
      await screen.findByText('가입된 이메일이라면 비밀번호 재설정 안내 메일을 보냈습니다.'),
    ).toBeInTheDocument();
    expect(screen.getByText('hong@nova.com')).toBeInTheDocument();
    expect(sent).toEqual({ body: { email: 'hong@nova.com' } });
  });

  it('"이메일 저장"으로 기억한 이메일을 미리 채운다', () => {
    savedEmail.save('saved@nova.com');
    renderWithProviders(<ResetPasswordPage />);
    expect(screen.getByLabelText(/이메일/)).toHaveValue('saved@nova.com');
  });
});
