import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { fail, ok } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import InquiryLookupPage from './InquiryLookupPage';
import InquiryPage from './InquiryPage';

async function fill(user: ReturnType<typeof renderWithProviders>['user']) {
  await user.selectOptions(screen.getByLabelText(/문의 종류/), 'SERVICE');
  await user.type(screen.getByLabelText(/이름/), '홍길동');
  await user.type(screen.getByLabelText(/이메일/), 'hong@example.com');
  await user.type(screen.getByLabelText(/제목/), '질문');
  await user.type(screen.getByLabelText(/^내용/), '궁금합니다');
  await user.type(screen.getByLabelText(/조회 비밀번호/, { selector: 'input' }), 'secret12');
}

describe('1:1 문의하기', () => {
  it('동의하지 않으면 보내지 않는다', async () => {
    const { user } = renderWithProviders(<InquiryPage />);
    await fill(user);
    await user.click(screen.getByRole('button', { name: '문의 보내기' }));
    expect(await screen.findByText('동의해야 문의할 수 있습니다.')).toBeInTheDocument();
  });

  it('접수하면 접수 번호를 보여 주고, 아무것도 저장하지 않는다', async () => {
    let body: unknown;
    server.use(
      http.post(API('/api/member/v1/guest-inquiries'), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(
          ok({ inquiryNo: '7KQ2-M9XD-R4TA', inquiredAt: '2026-12-25 10:00:00' }),
        );
      }),
    );
    const { user } = renderWithProviders(<InquiryPage />);
    await fill(user);
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: '문의 보내기' }));

    expect(await screen.findByText('7KQ2-M9XD-R4TA')).toBeInTheDocument();
    expect(body).toEqual({
      body: {
        category: 'SERVICE',
        name: '홍길동',
        email: 'hong@example.com',
        title: '질문',
        content: '궁금합니다',
        password: 'secret12',
        privacyAgreedYn: 'Y',
      },
    });
    expect(JSON.stringify({ ...localStorage })).not.toMatch(/7KQ2|secret12/);
  });
});

describe('답변 확인', () => {
  const submit = async () => {
    const { user } = renderWithProviders(<InquiryLookupPage />);
    await user.type(screen.getByLabelText(/접수 번호/), '7kq2m9xdr4ta');
    await user.type(screen.getByLabelText(/조회 비밀번호/, { selector: 'input' }), 'secret12');
    await user.click(screen.getByRole('button', { name: '확인' }));
  };

  it('답변 전이면 준비 중이라고 알려 준다', async () => {
    server.use(
      http.post(API('/api/member/v1/guest-inquiries/lookup'), () =>
        HttpResponse.json(
          ok({
            category: 'SERVICE',
            title: '질문',
            content: '궁금합니다',
            status: 'RECEIVED',
            inquiredAt: '2026-12-25 10:00:00',
            answer: null,
            answeredAt: null,
          }),
        ),
      ),
    );
    await submit();
    expect(await screen.findByText('답변을 준비하고 있습니다.')).toBeInTheDocument();
  });

  it.each([
    ['MEMBER-404-11', 404, '접수 번호 또는 비밀번호가 맞지 않습니다.'],
    ['MEMBER-429-02', 429, '여러 번 틀렸습니다. 10분 뒤에 다시 시도해 주세요.'],
  ])('%s 오류를 화면에 안내한다', async (code, status, text) => {
    server.use(
      http.post(API('/api/member/v1/guest-inquiries/lookup'), () =>
        HttpResponse.json(fail({ code }), { status }),
      ),
    );
    await submit();
    expect(await screen.findByRole('alert')).toHaveTextContent(text);
  });
});
