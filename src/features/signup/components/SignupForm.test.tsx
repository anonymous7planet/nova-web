import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { http as mock, HttpResponse } from 'msw';
import * as errorHandler from '@/shared/api/errorHandler';
import { API } from '@/test/msw/handlers';
import { fail, ok } from '@/test/msw/fixtures';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import { SignupForm } from './SignupForm';

// 본인인증은 실제 업체 대신 정해진 CI 를 돌려준다
vi.mock('../api/identityVerification', () => ({
  verifyIdentity: vi.fn(async () => ({ ci: 'test-ci' })),
}));

const SIGNUP_URL = API('/api/auth/v1/signup');

/** 가입 요청 본문을 받아 두는 가짜 API */
function captureSignup() {
  const captured: { body?: Record<string, unknown> } = {};
  server.use(
    mock.post(SIGNUP_URL, async ({ request }) => {
      captured.body = ((await request.json()) as { body: Record<string, unknown> }).body;
      return HttpResponse.json(ok(null));
    }),
  );
  return captured;
}

const next = (user: UserEvent) => user.click(screen.getByRole('button', { name: '다음' }));

async function fillAccount(user: UserEvent) {
  await user.type(screen.getByLabelText(/^이메일/), 'new@nova.com');
  await user.type(screen.getByLabelText(/^비밀번호\s*\*/), 'Nova1234!');
  await user.type(screen.getByLabelText(/^비밀번호 확인/), 'Nova1234!');
  await user.type(screen.getByLabelText(/^이름/), '홍길동');
  await user.type(screen.getByLabelText(/^휴대폰 번호/), '010-1234-5678');
  await user.click(screen.getByRole('button', { name: '본인인증 하기' }));
  await screen.findByText(/본인인증 완료/);
  await user.selectOptions(screen.getByLabelText(/^시\/도/), '서울특별시');
  await user.type(screen.getByLabelText(/^구\/군/), '강남구');
}

async function fillProfile(user: UserEvent) {
  fireEvent.change(screen.getByLabelText(/^생년월일/), { target: { value: '1990-01-01' } });
  await user.click(screen.getByRole('radio', { name: '남성' }));
  await user.type(screen.getByLabelText(/^키/), '175.5');
  await user.selectOptions(screen.getByLabelText(/^MBTI/), 'ISTJ');
  await user.selectOptions(screen.getByLabelText(/^혈액형/), 'A+');
  await user.selectOptions(screen.getByLabelText(/^최종 학력/), 'UNIVERSITY');
  await user.type(screen.getByLabelText(/^출신 초등학교/), '가초등학교');
  await user.type(screen.getByLabelText(/^출신 중학교/), '나중학교');
  await user.type(screen.getByLabelText(/^출신 고등학교/), '다고등학교');
  await user.selectOptions(screen.getByLabelText(/^직업군/), 'OFFICE');
  await user.type(screen.getByLabelText(/^상세 직업/), '개발자');
  await user.selectOptions(screen.getByLabelText(/^종교/), 'NONE');
  await user.click(radioIn('흡연', '아니오'));
  await user.click(radioIn('음주', '예'));
  await user.type(await screen.findByLabelText(/^주량/), '1.5');
}

/** 라디오 묶음 안에서 찾기 (흡연·음주 둘 다 "예/아니오" 라서) */
const radioIn = (groupName: string, optionName: string) =>
  within(screen.getByRole('radiogroup', { name: groupName })).getByRole('radio', {
    name: optionName,
  });

describe('SignupForm', () => {
  it('비어 있는 채로 "다음" 을 누르면 1단계에 머물며 오류를 보여 준다', async () => {
    const { user } = renderWithProviders(<SignupForm />);

    await next(user);

    expect(await screen.findByText('본인인증을 해 주세요.')).toBeInTheDocument();
    expect(screen.getAllByText('필수 입력 항목입니다.').length).toBeGreaterThan(0);
    expect(screen.getByText('1. 계정 정보')).toHaveAttribute('aria-current', 'step');
  });

  it('세 단계를 채워 가입하면 nova-api 형식으로 보내고 onSuccess 를 부른다', async () => {
    const captured = captureSignup();
    const onSuccess = vi.fn();
    const { user } = renderWithProviders(<SignupForm onSuccess={onSuccess} />);

    await fillAccount(user);
    await next(user);
    expect(await screen.findByText('2. 프로필')).toHaveAttribute('aria-current', 'step');

    await fillProfile(user);
    await next(user);
    expect(await screen.findByText('3. 약관 동의')).toHaveAttribute('aria-current', 'step');

    // 필수 약관을 체크하지 않으면 가입할 수 없다
    await user.click(screen.getByRole('button', { name: '가입하기' }));
    expect(await screen.findByText('필수 약관에 동의해 주세요.')).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: '전체 동의' }));
    expect(screen.getByRole('checkbox', { name: /마케팅/ })).toBeChecked();
    await user.click(screen.getByRole('button', { name: '가입하기' }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(captured.body).toMatchObject({
      email: 'new@nova.com',
      phoneNumber: '01012345678',
      ci: 'test-ci',
      city: '서울특별시',
      height: 175.5,
      bloodType: 'A+',
      isSmoker: 'N',
      smokingAmount: null,
      isDrinker: 'Y',
      drinkingAmount: 1.5,
      isTermsAgreed: 'Y',
      isMarketingAgreed: 'Y',
    });
  });

  it('"이전" 으로 돌아가도 입력한 값이 남아 있다', async () => {
    const { user } = renderWithProviders(<SignupForm />);

    await fillAccount(user);
    await next(user);
    await screen.findByText('2. 프로필');
    await user.click(screen.getByRole('button', { name: '이전' }));

    expect(await screen.findByLabelText(/^이메일/)).toHaveValue('new@nova.com');
    expect(screen.getByText(/본인인증 완료/)).toBeInTheDocument();
  });

  it('흡연 "예" 를 고르면 상세 칸이 나오고, "아니오" 면 사라진다', async () => {
    const { user } = renderWithProviders(<SignupForm />);
    await fillAccount(user);
    await next(user);
    await screen.findByText('2. 프로필');

    await user.click(radioIn('흡연', '예'));
    expect(screen.getByLabelText(/^하루 흡연량/)).toBeInTheDocument();

    await user.click(radioIn('흡연', '아니오'));
    expect(screen.queryByLabelText(/^하루 흡연량/)).not.toBeInTheDocument();
  });

  it('서버 입력 오류는 그 칸이 있는 단계로 돌아가 보여 준다', async () => {
    server.use(
      mock.post(SIGNUP_URL, () =>
        HttpResponse.json(
          fail({
            code: 'COMMON-400-01',
            violations: [
              { field: 'passwordMatch', message: '비밀번호와 비밀번호 확인이 일치하지 않습니다.' },
            ],
          }),
          { status: 400 },
        ),
      ),
    );
    const { user } = renderWithProviders(<SignupForm />);

    await fillAccount(user);
    await next(user);
    await fillProfile(user);
    await next(user);
    await user.click(await screen.findByRole('checkbox', { name: '전체 동의' }));
    await user.click(screen.getByRole('button', { name: '가입하기' }));

    expect(
      await screen.findByText('비밀번호와 비밀번호 확인이 일치하지 않습니다.'),
    ).toBeInTheDocument();
    expect(screen.getByText('1. 계정 정보')).toHaveAttribute('aria-current', 'step');
  });

  it('입력 오류가 아닌 오류(이메일 중복 등)는 공통 오류 처리기로 넘긴다', async () => {
    const handleApiError = vi.spyOn(errorHandler, 'handleApiError').mockImplementation(() => {});
    server.use(
      mock.post(SIGNUP_URL, () =>
        HttpResponse.json(
          fail({
            code: 'AUTH-409-01',
            message: '이미 사용 중인 이메일입니다.',
            displayType: 'ALERT',
          }),
          { status: 409 },
        ),
      ),
    );
    const { user } = renderWithProviders(<SignupForm />);

    await fillAccount(user);
    await next(user);
    await fillProfile(user);
    await next(user);
    await user.click(await screen.findByRole('checkbox', { name: '전체 동의' }));
    await user.click(screen.getByRole('button', { name: '가입하기' }));

    await waitFor(() => expect(handleApiError).toHaveBeenCalled());
    expect(handleApiError.mock.calls[0]?.[0]).toMatchObject({ code: 'AUTH-409-01' });
    handleApiError.mockRestore();
  });
});
