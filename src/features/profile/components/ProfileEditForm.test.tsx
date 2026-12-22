import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { useAuthStore } from '@/features/auth';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import { ProfileEditForm } from './ProfileEditForm';

describe('ProfileEditForm', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: { email: 'hong@nova.com', name: '홍길동', gender: 'M' },
      status: 'authenticated',
    });
  });

  it('이름을 로그인 정보로 미리 채운다', () => {
    renderWithProviders(<ProfileEditForm />);
    expect(screen.getByLabelText(/이름/)).toHaveValue('홍길동');
  });

  it('저장하면 서버에 보내고 로그인 정보의 이름도 바꾼다', async () => {
    let sent: unknown;
    server.use(
      http.put('*/api/auth/v1/members/me', async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json({ success: true, message: 'ok', data: { name: '김철수' } });
      }),
    );
    const onSuccess = vi.fn();
    const { user } = renderWithProviders(<ProfileEditForm onSuccess={onSuccess} />);

    await user.clear(screen.getByLabelText(/이름/));
    await user.type(screen.getByLabelText(/이름/), '김철수');
    await user.type(screen.getByLabelText(/휴대폰/), '010-9876-5432');
    await user.click(screen.getByRole('button', { name: '저장' }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(sent).toEqual({
      body: { name: '김철수', phoneNumber: '01098765432', city: null, district: null },
    });
    expect(useAuthStore.getState().user?.name).toBe('김철수');
  });

  it('시/도만 고르면 구/군 칸에 오류를 보여 주고 보내지 않는다', async () => {
    const onSuccess = vi.fn();
    const { user } = renderWithProviders(<ProfileEditForm onSuccess={onSuccess} />);

    await user.selectOptions(screen.getByLabelText(/시\/도/), '서울특별시');
    await user.click(screen.getByRole('button', { name: '저장' }));

    expect(await screen.findByText('필수 입력 항목입니다.')).toBeInTheDocument();
    expect(screen.getByLabelText(/구\/군/)).toHaveAttribute('aria-invalid', 'true');
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('서버 입력 오류(violations)를 해당 칸에 표시한다', async () => {
    server.use(
      http.put('*/api/auth/v1/members/me', () =>
        HttpResponse.json(
          {
            success: false,
            message: '입력값을 확인해 주세요.',
            data: null,
            error: {
              code: 'COMMON-400-01',
              displayType: 'NONE',
              violations: [{ field: 'name', message: '이름은 2자 이상입니다.' }],
            },
          },
          { status: 400 },
        ),
      ),
    );
    const { user } = renderWithProviders(<ProfileEditForm />);
    await user.click(screen.getByRole('button', { name: '저장' }));

    expect(await screen.findByText('이름은 2자 이상입니다.')).toBeInTheDocument();
  });

  it('onCancel 을 주면 취소 버튼이 보이고 누르면 호출된다', async () => {
    const onCancel = vi.fn();
    const { user } = renderWithProviders(<ProfileEditForm onCancel={onCancel} />);
    await user.click(screen.getByRole('button', { name: '취소' }));
    expect(onCancel).toHaveBeenCalled();
  });
});
