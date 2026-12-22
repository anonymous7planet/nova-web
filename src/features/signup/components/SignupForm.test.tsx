import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { http as mock, HttpResponse } from 'msw';
import * as errorHandler from '@/shared/api/errorHandler';
import { API } from '@/test/msw/handlers';
import { fail, ok, tokenInfo } from '@/test/msw/fixtures';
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
      return HttpResponse.json(
        ok({ email: 'new@nova.com', name: '홍길동', gender: 'M', tokenInfo: tokenInfo() }),
      );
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

/** 서버에서 받는 코드 목록이 채워질 때까지 기다린 뒤 고른다 */
async function selectServerCode(user: UserEvent, label: RegExp, optionText: string) {
  const select = screen.getByLabelText(label);
  await within(select).findByRole('option', { name: optionText });
  await user.selectOptions(select, optionText);
}

async function fillBasic(user: UserEvent) {
  await user.type(screen.getByLabelText(/^닉네임/), '길동이');
  fireEvent.change(screen.getByLabelText(/^생년월일/), { target: { value: '1990-01-01' } });
  await user.click(screen.getByRole('radio', { name: '남성' }));
  await user.type(screen.getByLabelText(/^키/), '175.5');
  await selectServerCode(user, /^체형/, '보통');
  await user.selectOptions(screen.getByLabelText(/^MBTI/), 'ISTJ');
  await user.selectOptions(screen.getByLabelText(/^혈액형/), 'A+');
}

async function fillCareer(user: UserEvent) {
  await user.selectOptions(screen.getByLabelText(/^최종 학력/), 'UNIVERSITY');
  await user.selectOptions(screen.getByLabelText(/^직업군/), 'OFFICE');
  await user.type(screen.getByLabelText(/^상세 직업/), '개발자');
  await selectServerCode(user, /^연 소득/, '비공개');
}

async function fillLife(user: UserEvent) {
  await user.selectOptions(screen.getByLabelText(/^종교/), 'NONE');
  await user.click(radioIn('흡연', '아니오'));
  await user.click(radioIn('음주', '예'));
  await user.type(await screen.findByLabelText(/^주량/), '1.5');
  await selectServerCode(user, /^결혼 여부/, '미혼');
  await user.click(radioIn('자녀 여부', '아니오'));
  await selectServerCode(user, /^결혼 계획/, '1년 이내');
  await selectServerCode(user, /^형제 관계/, '첫째');
}

async function fillIntro(user: UserEvent) {
  await user.click(await screen.findByRole('checkbox', { name: '여행' }));
  await user.click(screen.getByRole('checkbox', { name: '영화' }));
  await user.type(screen.getByLabelText(/^제목/), '안녕하세요');
  await user.type(screen.getByLabelText(/^내용/), '반갑습니다.');
}

/** 관심사·소개(5단계)까지 간다 */
async function goToIntro(user: UserEvent) {
  await fillAccount(user);
  await next(user);
  await screen.findByText('2. 기본 프로필');
  await fillBasic(user);
  await next(user);
  await screen.findByText('3. 학력·직업');
  await fillCareer(user);
  await next(user);
  await screen.findByText('4. 생활·가족');
  await fillLife(user);
  await next(user);
  await screen.findByText('5. 관심사·소개');
}

/** 1~5단계를 채우고 약관 단계로 간다 */
async function fillUntilAgreement(user: UserEvent) {
  await goToIntro(user);
  await fillIntro(user);
  await next(user);
  expect(await screen.findByText('6. 약관 동의')).toHaveAttribute('aria-current', 'step');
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

  it('여섯 단계를 채워 가입하면 nova-api 형식으로 보내고 로그인 응답으로 onSuccess 를 부른다', async () => {
    const captured = captureSignup();
    const onSuccess = vi.fn();
    const { user } = renderWithProviders(<SignupForm onSuccess={onSuccess} />);

    await fillUntilAgreement(user);

    // 필수 약관을 체크하지 않으면 가입할 수 없다
    await user.click(screen.getByRole('button', { name: '가입하기' }));
    expect(await screen.findByText('필수 약관에 동의해 주세요.')).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: '전체 동의' }));
    expect(screen.getByRole('checkbox', { name: /마케팅/ })).toBeChecked();
    await user.click(screen.getByRole('button', { name: '가입하기' }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(onSuccess.mock.calls[0]?.[0]).toMatchObject({
      email: 'new@nova.com',
      tokenInfo: { accessToken: expect.any(String) },
    });
    expect(captured.body).toMatchObject({
      nickname: '길동이',
      bodyType: 'NORMAL',
      incomeRange: 'PRIVATE',
      maritalStatus: 'SINGLE',
      hasChildren: 'N',
      marriagePlan: 'WITHIN_1Y',
      siblingOrder: 'FIRST',
      hobbies: ['TRAVEL', 'MOVIE'],
      introductions: [{ title: '안녕하세요', content: '반갑습니다.' }],
      elementarySchool: null,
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
    await screen.findByText('2. 기본 프로필');
    await user.click(screen.getByRole('button', { name: '이전' }));

    expect(await screen.findByLabelText(/^이메일/)).toHaveValue('new@nova.com');
    expect(screen.getByText(/본인인증 완료/)).toBeInTheDocument();
  });

  it('흡연 "예" 를 고르면 상세 칸이 나오고, "아니오" 면 사라진다', async () => {
    const { user } = renderWithProviders(<SignupForm />);
    await fillAccount(user);
    await next(user);
    await screen.findByText('2. 기본 프로필');
    await fillBasic(user);
    await next(user);
    await fillCareer(user);
    await next(user);
    await screen.findByText('4. 생활·가족');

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

    await fillUntilAgreement(user);
    await user.click(screen.getByRole('checkbox', { name: '전체 동의' }));
    await user.click(screen.getByRole('button', { name: '가입하기' }));

    expect(
      await screen.findByText('비밀번호와 비밀번호 확인이 일치하지 않습니다.'),
    ).toBeInTheDocument();
    expect(screen.getByText('1. 계정 정보')).toHaveAttribute('aria-current', 'step');
  });

  it('서버의 자기소개 오류(introductions[0].title)는 5단계 그 칸에 보여 준다', async () => {
    server.use(
      mock.post(SIGNUP_URL, () =>
        HttpResponse.json(
          fail({
            code: 'COMMON-400-01',
            violations: [{ field: 'introductions[0].title', message: '제목이 너무 깁니다.' }],
          }),
          { status: 400 },
        ),
      ),
    );
    const { user } = renderWithProviders(<SignupForm />);

    await fillUntilAgreement(user);
    await user.click(screen.getByRole('checkbox', { name: '전체 동의' }));
    await user.click(screen.getByRole('button', { name: '가입하기' }));

    expect(await screen.findByText('제목이 너무 깁니다.')).toBeInTheDocument();
    expect(screen.getByText('5. 관심사·소개')).toHaveAttribute('aria-current', 'step');
  });

  it('관심사는 5개를 고르면 나머지는 고를 수 없다', async () => {
    const { user } = renderWithProviders(<SignupForm />);
    await goToIntro(user);

    for (const name of ['운동', '여행', '독서', '영화', '음악']) {
      await user.click(await screen.findByRole('checkbox', { name }));
    }
    expect(screen.getByRole('checkbox', { name: '요리' })).toBeDisabled();
    expect(screen.getByText('1~5개를 골라 주세요 (5/5)')).toBeInTheDocument();
  });

  it('자기소개는 3개까지 추가하고 1개는 남아야 한다', async () => {
    const { user } = renderWithProviders(<SignupForm />);
    await goToIntro(user);

    expect(screen.queryByRole('button', { name: '자기소개 1 삭제' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '자기소개 추가 (1/3)' }));
    await user.click(screen.getByRole('button', { name: '자기소개 추가 (2/3)' }));
    expect(screen.queryByRole('button', { name: /자기소개 추가/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '자기소개 3 삭제' }));
    expect(screen.getByRole('button', { name: '자기소개 추가 (2/3)' })).toBeInTheDocument();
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

    await fillUntilAgreement(user);
    await user.click(screen.getByRole('checkbox', { name: '전체 동의' }));
    await user.click(screen.getByRole('button', { name: '가입하기' }));

    await waitFor(() => expect(handleApiError).toHaveBeenCalled());
    expect(handleApiError.mock.calls[0]?.[0]).toMatchObject({ code: 'AUTH-409-01' });
    handleApiError.mockRestore();
  });
});
