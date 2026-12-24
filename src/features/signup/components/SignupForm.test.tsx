import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { http as mock, HttpResponse } from 'msw';
import type { MockInstance } from 'vitest';
import { profileImageApi } from '@/features/photo';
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

/** 이메일 인증: 인증번호 받기 → 123456 입력 → 확인 */
async function verifyEmail(user: UserEvent, code = '123456') {
  await user.click(screen.getByRole('button', { name: '인증번호 받기' }));
  await user.type(await screen.findByLabelText(/^인증번호/), code);
  await user.click(screen.getByRole('button', { name: '확인' }));
}

async function fillAccount(user: UserEvent) {
  await user.type(screen.getByLabelText(/^이메일\s*\*/), 'new@nova.com');
  await verifyEmail(user);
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
  await selectServerCode(user, /^MBTI/, 'ISTJ');
  await selectServerCode(user, /^혈액형/, 'A형 Rh+');
}

async function fillCareer(user: UserEvent) {
  await selectServerCode(user, /^최종 학력/, '대학교 졸업');
  await selectServerCode(user, /^직업군/, '일반 직장인');
  await user.type(screen.getByLabelText(/^상세 직업/), '개발자');
  await selectServerCode(user, /^연 소득/, '비공개');
}

async function fillLife(user: UserEvent) {
  await selectServerCode(user, /^종교/, '무교');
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

const jpg = (name: string) => new File([new Uint8Array(10)], name, { type: 'image/jpeg' });
const fileInput = () => document.querySelector<HTMLInputElement>('input[type="file"]')!;

/** 1~5단계를 채우고 사진 단계로 간다 */
async function goToPhoto(user: UserEvent) {
  await goToIntro(user);
  await fillIntro(user);
  await next(user);
  expect(await screen.findByText('6. 프로필 사진')).toHaveAttribute('aria-current', 'step');
}

/** 1~6단계를 채우고(사진 3장) 약관 단계로 간다 */
async function fillUntilAgreement(user: UserEvent) {
  await goToPhoto(user);
  await user.upload(fileInput(), [jpg('a.jpg'), jpg('b.jpg'), jpg('c.jpg')]);
  await next(user);
  expect(await screen.findByText('7. 약관 동의')).toHaveAttribute('aria-current', 'step');
}

/** 약관 전체 동의 후 가입하기 */
async function agreeAndSubmit(user: UserEvent) {
  await user.click(screen.getByRole('checkbox', { name: '전체 동의' }));
  await user.click(screen.getByRole('button', { name: '가입하기' }));
}

/** 라디오 묶음 안에서 찾기 (흡연·음주 둘 다 "예/아니오" 라서) */
const radioIn = (groupName: string, optionName: string) =>
  within(screen.getByRole('radiogroup', { name: groupName })).getByRole('radio', {
    name: optionName,
  });

describe('SignupForm', () => {
  // 사진 올리기는 공통 사진 API 를 흉내 낸다 (multipart 전송 자체는 shared/api/http.test.ts 에서 검사)
  let replacePhotos: MockInstance<typeof profileImageApi.replace>;
  beforeEach(() => {
    replacePhotos = vi.spyOn(profileImageApi, 'replace').mockResolvedValue([]);
  });
  afterEach(() => replacePhotos.mockRestore());

  it('비어 있는 채로 "다음" 을 누르면 1단계에 머물며 오류를 보여 준다', async () => {
    const { user } = renderWithProviders(<SignupForm />);

    await next(user);

    expect(await screen.findByText('본인인증을 해 주세요.')).toBeInTheDocument();
    expect(screen.getAllByText('필수 입력 항목입니다.').length).toBeGreaterThan(0);
    expect(screen.getByText('1. 계정 정보')).toHaveAttribute('aria-current', 'step');
  });

  it('일곱 단계를 채워 가입하면 가입 → 로그인 → 고른 사진 올리기 순서로 진행한다', async () => {
    const captured = captureSignup();
    const order: string[] = [];
    const onSignedUp = vi.fn((_response: unknown) => order.push('signedUp'));
    const onComplete = vi.fn(() => order.push('complete'));
    replacePhotos.mockImplementation(async () => {
      order.push('upload');
      return [];
    });
    const { user } = renderWithProviders(
      <SignupForm onSignedUp={onSignedUp} onComplete={onComplete} />,
    );

    await fillUntilAgreement(user);

    // 필수 약관을 체크하지 않으면 가입할 수 없다
    await user.click(screen.getByRole('button', { name: '가입하기' }));
    expect(await screen.findByText('필수 약관에 동의해 주세요.')).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: '전체 동의' }));
    expect(screen.getByRole('checkbox', { name: /마케팅/ })).toBeChecked();
    await user.click(screen.getByRole('button', { name: '가입하기' }));

    await waitFor(() => expect(onComplete).toHaveBeenCalled());
    // 사진은 로그인(토큰)한 뒤에 올린다
    expect(order).toEqual(['signedUp', 'upload', 'complete']);
    expect(replacePhotos.mock.calls[0]?.[0].map((file) => file.name)).toEqual([
      'a.jpg',
      'b.jpg',
      'c.jpg',
    ]);
    // 사진은 가입 요청에 넣지 않는다
    expect(captured.body).not.toHaveProperty('photos');
    expect(onSignedUp.mock.calls[0]?.[0]).toMatchObject({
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
      emailVerificationToken: 'test-email-token',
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

  it('사진 단계는 3장 미만이면 다음으로 갈 수 없다', async () => {
    const { user } = renderWithProviders(<SignupForm />);
    await goToPhoto(user);

    await next(user);
    expect(await screen.findByText('사진을 3~5장 골라 주세요.')).toBeInTheDocument();

    await user.upload(fileInput(), [jpg('a.jpg'), jpg('b.jpg')]);
    await next(user);
    expect(screen.getByText('6. 프로필 사진')).toHaveAttribute('aria-current', 'step');

    // 3장이 되면 오류가 바로 사라진다
    await user.upload(fileInput(), [jpg('c.jpg')]);
    await waitFor(() =>
      expect(screen.queryByText('사진을 3~5장 골라 주세요.')).not.toBeInTheDocument(),
    );
  });

  it('가입 후 사진 올리기만 실패하면 이 화면에서 고른 사진으로 다시 올린다', async () => {
    captureSignup();
    const onComplete = vi.fn();
    replacePhotos.mockRejectedValueOnce(new Error('network'));
    const { user } = renderWithProviders(<SignupForm onComplete={onComplete} />);

    await fillUntilAgreement(user);
    await agreeAndSubmit(user);

    expect(
      await screen.findByText(/가입은 완료되었지만 사진을 올리지 못했습니다/),
    ).toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();
    expect(screen.getAllByRole('img')).toHaveLength(3);

    await user.click(screen.getByRole('button', { name: '사진 다시 올리기' }));
    await waitFor(() => expect(onComplete).toHaveBeenCalled());
    expect(replacePhotos).toHaveBeenCalledTimes(2);
    expect(replacePhotos.mock.calls[1]?.[0]).toHaveLength(3);
  });

  it('비밀번호·비밀번호 확인 칸은 보기 버튼으로 입력한 글자를 볼 수 있다', async () => {
    const { user } = renderWithProviders(<SignupForm />);
    const password = screen.getByLabelText(/^비밀번호\s*\*/);
    const confirm = screen.getByLabelText(/^비밀번호 확인/);
    const [showPassword, showConfirm] = screen.getAllByRole('button', { name: '비밀번호 보기' });
    expect(password).toHaveAttribute('type', 'password');
    expect(confirm).toHaveAttribute('type', 'password');

    await user.click(showPassword!);
    expect(password).toHaveAttribute('type', 'text');
    expect(showPassword).toHaveAttribute('aria-pressed', 'true');
    // 칸마다 따로 동작한다
    expect(confirm).toHaveAttribute('type', 'password');

    await user.click(showConfirm!);
    expect(confirm).toHaveAttribute('type', 'text');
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

  it('정원이 찬 성별은 "(마감)"으로 보이고 고를 수 없다', async () => {
    server.use(
      mock.get(API('/api/auth/v1/signup/availability'), () =>
        HttpResponse.json(
          ok({
            maleAvailable: true,
            femaleAvailable: false,
            otherAvailable: true,
            dailyAvailable: true,
          }),
        ),
      ),
    );
    const { user } = renderWithProviders(<SignupForm />);
    await fillAccount(user);
    await next(user);
    await screen.findByText('2. 기본 프로필');

    expect(await screen.findByRole('radio', { name: '여성 (마감)' })).toBeDisabled();
    expect(screen.getByRole('radio', { name: '남성' })).toBeEnabled();
  });

  it('가입 때 성별 정원이 차면(AUTH-409-05) 2단계 성별 칸에 서버 문구를 보여 준다', async () => {
    const handleApiErrorSpy = vi.spyOn(errorHandler, 'handleApiError').mockImplementation(() => {});
    server.use(
      mock.post(SIGNUP_URL, () =>
        HttpResponse.json(
          fail({
            code: 'AUTH-409-05',
            message: '가입 정원이 모두 찼습니다. 다음 모집을 기다려주세요.',
          }),
          { status: 409 },
        ),
      ),
    );
    const { user } = renderWithProviders(<SignupForm />);
    await fillUntilAgreement(user);
    await agreeAndSubmit(user);

    expect(await screen.findByText('2. 기본 프로필')).toHaveAttribute('aria-current', 'step');
    expect(
      screen.getByText('가입 정원이 모두 찼습니다. 다음 모집을 기다려주세요.'),
    ).toBeInTheDocument();
    expect(handleApiErrorSpy).not.toHaveBeenCalled();
  });

  it('가입 때 오늘 인원이 차면(AUTH-409-06) 공통 오류 처리기(경고창)로 넘긴다', async () => {
    const handleApiErrorSpy = vi.spyOn(errorHandler, 'handleApiError').mockImplementation(() => {});
    server.use(
      mock.post(SIGNUP_URL, () =>
        HttpResponse.json(
          fail({ code: 'AUTH-409-06', message: '오늘 가입할 수 있는 인원이 모두 찼습니다.' }),
          { status: 409 },
        ),
      ),
    );
    const { user } = renderWithProviders(<SignupForm />);
    await fillUntilAgreement(user);
    await agreeAndSubmit(user);

    await waitFor(() => expect(handleApiErrorSpy).toHaveBeenCalledOnce());
  });

  it('이메일 확인증이 만료되면(AUTH-400-10) 1단계로 돌아가 다시 인증하게 한다', async () => {
    server.use(
      mock.post(SIGNUP_URL, () =>
        HttpResponse.json(fail({ code: 'AUTH-400-10', message: '이메일 인증이 필요합니다.' }), {
          status: 400,
        }),
      ),
    );
    const { user } = renderWithProviders(<SignupForm />);
    await fillUntilAgreement(user);
    await agreeAndSubmit(user);

    expect(await screen.findByText('1. 계정 정보')).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText('이메일 인증이 필요합니다.')).toBeInTheDocument();
    expect(screen.queryByText(/이메일 인증 완료/)).not.toBeInTheDocument();
    // 다시 인증할 수 있다
    expect(
      screen.getByRole('button', { name: /인증번호 (다시 )?받기|초 뒤 다시 받기/ }),
    ).toBeInTheDocument();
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
