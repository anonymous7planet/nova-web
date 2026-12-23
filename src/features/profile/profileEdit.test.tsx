import { screen, waitFor } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { fail, ok } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { myInfo } from '@/test/msw/member';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import { ProfileEditForm } from './components/ProfileEditForm';
import { toProfileFormValues } from './model/schema';

const PROFILE_URL = API('/api/auth/v1/members/me/profile');

describe('toProfileFormValues', () => {
  it('서버 값을 폼 글자로 바꾸고 null 은 빈칸으로 둔다', () => {
    const values = toProfileFormValues(myInfo());
    expect(values).toMatchObject({
      city: '서울특별시',
      district: '강남구',
      nickname: '길동이',
      height: '175.5',
      elementarySchool: '',
      university: '노바대학교',
      drinkingAmount: '1.5',
      drinkingType: '맥주',
      hobbies: ['TRAVEL', 'MOVIE'],
      introductions: [{ title: '안녕하세요', content: '여행을 좋아합니다.' }],
    });
  });

  it('흡연·음주가 "아니오" 면 상세 칸을 비운다 (서버의 0 도 빈칸)', () => {
    const values = toProfileFormValues(
      myInfo({ isDrinker: 'N', drinkingAmount: 2, drinkingType: '소주', smokingAmount: 0 }),
    );
    expect(values).toMatchObject({ drinkingAmount: '', drinkingType: '', smokingAmount: '' });
  });

  it('자기소개가 없으면 빈 칸 1개를 둔다', () => {
    expect(toProfileFormValues(myInfo({ introductions: [] })).introductions).toEqual([
      { title: '', content: '' },
    ]);
  });
});

describe('ProfileEditForm', () => {
  it('지금 값을 채워 보여 주고, 바꿀 수 없는 생년월일·성별은 없다', async () => {
    renderWithProviders(<ProfileEditForm info={myInfo()} />);

    expect(screen.getByLabelText(/^닉네임/)).toHaveValue('길동이');
    expect(screen.getByLabelText(/^구\/군/)).toHaveValue('강남구');
    expect(screen.getByLabelText(/^대학교/)).toHaveValue('노바대학교');
    expect(await screen.findByRole('checkbox', { name: '여행' })).toBeChecked();
    expect(screen.queryByLabelText(/^생년월일/)).not.toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: '남성' })).not.toBeInTheDocument();
  });

  it('저장하면 전체 프로필을 PUT 으로 보내고 onSuccess 를 부른다', async () => {
    let body: Record<string, unknown> = {};
    server.use(
      mock.put(PROFILE_URL, async ({ request }) => {
        body = ((await request.json()) as { body: Record<string, unknown> }).body;
        return HttpResponse.json(ok(myInfo()));
      }),
    );
    const onSuccess = vi.fn();
    const { user } = renderWithProviders(<ProfileEditForm info={myInfo()} onSuccess={onSuccess} />);
    await screen.findByRole('checkbox', { name: '여행' });

    const nickname = screen.getByLabelText(/^닉네임/);
    await user.clear(nickname);
    await user.type(nickname, '새닉네임');
    await user.clear(screen.getByLabelText(/^대학교/));
    await user.click(screen.getByRole('button', { name: '저장' }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(body).toMatchObject({
      city: '서울특별시',
      district: '강남구',
      nickname: '새닉네임',
      height: 175.5,
      university: null,
      highSchool: '노바고등학교',
      isDrinker: 'Y',
      drinkingAmount: 1.5,
      hobbies: ['TRAVEL', 'MOVIE'],
    });
    expect(body).not.toHaveProperty('birthDate');
    expect(body).not.toHaveProperty('email');
  });

  it('서버 입력 오류(introductions[0].title)는 그 칸 아래에 보여 준다', async () => {
    server.use(
      mock.put(PROFILE_URL, () =>
        HttpResponse.json(
          fail({
            code: 'COMMON-400-01',
            violations: [{ field: 'introductions[0].title', message: '제목이 너무 깁니다.' }],
          }),
          { status: 400 },
        ),
      ),
    );
    const { user } = renderWithProviders(<ProfileEditForm info={myInfo()} />);
    await screen.findByRole('checkbox', { name: '여행' });
    await user.click(screen.getByRole('button', { name: '저장' }));

    expect(await screen.findByText('제목이 너무 깁니다.')).toBeInTheDocument();
  });
});
