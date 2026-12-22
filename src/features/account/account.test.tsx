import { screen, waitFor } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { useAuthStore } from '@/features/auth';
import { myInfoKeys, type MyInfo } from '@/features/profile';
import { tokenStore } from '@/shared/auth/tokenStore';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { useDialogStore } from '@/shared/ui/dialog/dialogStore';
import { ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { myInfo } from '@/test/msw/member';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import { AgreementSettings } from './components/AgreementSettings';
import { PasswordChangeForm } from './components/PasswordChangeForm';
import { WithdrawForm } from './components/WithdrawForm';
import { passwordChangeSchema } from './model/schema';

beforeEach(() => {
  useDialogStore.setState({ queue: [] });
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false;
  };
  useAuthStore.setState({
    user: { email: 'hong@nova.com', name: '홍길동', gender: 'M' },
    status: 'authenticated',
  });
  tokenStore.setTokens(tokenInfo());
});

const field = (label: RegExp) => screen.getByLabelText(label, { selector: 'input' });

describe('passwordChangeSchema', () => {
  const valid = {
    currentPassword: 'password1!',
    newPassword: 'NewPass1!',
    newPasswordConfirm: 'NewPass1!',
  };
  const paths = (values: typeof valid) => {
    const result = passwordChangeSchema.safeParse(values);
    return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
  };

  it('올바른 값은 통과', () => expect(paths(valid)).toEqual([]));
  it('새 비밀번호 확인이 다르면 오류', () =>
    expect(paths({ ...valid, newPasswordConfirm: 'Other1!x' })).toEqual(['newPasswordConfirm']));
  it('지금과 같은 비밀번호면 오류', () =>
    expect(
      paths({
        currentPassword: 'NewPass1!',
        newPassword: 'NewPass1!',
        newPasswordConfirm: 'NewPass1!',
      }),
    ).toEqual(['newPassword']));
  it('규칙에 맞지 않는 새 비밀번호는 오류', () =>
    expect(paths({ ...valid, newPassword: 'short', newPasswordConfirm: 'short' })).toContain(
      'newPassword',
    ));
});

describe('PasswordChangeForm', () => {
  async function fill(user: ReturnType<typeof renderWithProviders>['user'], current: string) {
    await user.type(field(/^지금 비밀번호/), current);
    await user.type(field(/^새 비밀번호\s*\*?$/), 'NewPass1!');
    await user.type(field(/^새 비밀번호 확인/), 'NewPass1!');
    await user.click(screen.getByRole('button', { name: '변경하기' }));
  }

  it('성공하면 새 토큰으로 바꾸고 onSuccess 를 부른다', async () => {
    const onSuccess = vi.fn();
    const { user } = renderWithProviders(<PasswordChangeForm onSuccess={onSuccess} />);
    await fill(user, 'password1!');

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(tokenStore.getAccessToken()).toContain('changed');
  });

  it('지금 비밀번호가 틀리면(AUTH-400-06) 그 칸 아래에 서버 문구를 보여 준다', async () => {
    const onSuccess = vi.fn();
    const { user } = renderWithProviders(<PasswordChangeForm onSuccess={onSuccess} />);
    await fill(user, 'wrong1!A');

    expect(await screen.findByText('현재 비밀번호가 일치하지 않습니다.')).toBeInTheDocument();
    expect(field(/^지금 비밀번호/)).toHaveAttribute('aria-invalid', 'true');
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('같은 비밀번호(AUTH-400-07)는 새 비밀번호 칸에 보여 준다', async () => {
    server.use(
      mock.put(API('/api/auth/v1/members/me/password'), () =>
        HttpResponse.json(
          {
            success: false,
            message: '',
            data: null,
            error: { code: 'AUTH-400-07', message: '기존과 다른 비밀번호를 입력해주세요.' },
          },
          { status: 400 },
        ),
      ),
    );
    const { user } = renderWithProviders(<PasswordChangeForm />);
    await fill(user, 'password1!');

    expect(await screen.findByText('기존과 다른 비밀번호를 입력해주세요.')).toBeInTheDocument();
    expect(field(/^새 비밀번호\s*\*?$/)).toHaveAttribute('aria-invalid', 'true');
  });
});

describe('WithdrawForm', () => {
  function renderForm(onSuccess = vi.fn()) {
    return {
      onSuccess,
      ...renderWithProviders(
        <>
          <WithdrawForm onSuccess={onSuccess} />
          <DialogHost />
        </>,
      ),
    };
  }

  it('확인 창에서 취소하면 요청하지 않는다', async () => {
    let called = false;
    server.use(
      mock.post(API('/api/auth/v1/members/me/withdraw'), () => {
        called = true;
        return HttpResponse.json(ok(null));
      }),
    );
    const { user } = renderForm();
    await user.type(field(/^비밀번호 확인/), 'password1!');
    await user.click(screen.getByRole('button', { name: '탈퇴하기' }));
    expect(await screen.findByText('정말 탈퇴할까요?')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '취소' }));

    expect(called).toBe(false);
  });

  it('확인하면 사유와 함께 보내고, 로그인 정보를 모두 지운다', async () => {
    let body: unknown;
    server.use(
      mock.post(API('/api/auth/v1/members/me/withdraw'), async ({ request }) => {
        body = ((await request.json()) as { body: unknown }).body;
        return HttpResponse.json(ok(null));
      }),
    );
    const { user, onSuccess } = renderForm();
    await user.type(field(/^비밀번호 확인/), 'password1!');
    await user.type(screen.getByLabelText(/^탈퇴 사유/), ' 좋은 인연을 만났어요 ');
    await user.click(screen.getByRole('button', { name: '탈퇴하기' }));
    await user.click(await screen.findByRole('button', { name: '확인' }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(body).toEqual({ password: 'password1!', reason: '좋은 인연을 만났어요' });
    expect(useAuthStore.getState().status).toBe('unauthenticated');
    expect(tokenStore.getRefreshToken()).toBeNull();
  });

  it('사유를 비우면 null 로 보내고, 비밀번호가 틀리면 그 칸에 보여 준다', async () => {
    let body: unknown;
    server.use(
      mock.post(API('/api/auth/v1/members/me/withdraw'), async ({ request }) => {
        body = ((await request.json()) as { body: unknown }).body;
        return HttpResponse.json(
          {
            success: false,
            message: '',
            data: null,
            error: { code: 'AUTH-400-06', message: '현재 비밀번호가 일치하지 않습니다.' },
          },
          { status: 400 },
        );
      }),
    );
    const { user, onSuccess } = renderForm();
    await user.type(field(/^비밀번호 확인/), 'wrong1!A');
    await user.click(screen.getByRole('button', { name: '탈퇴하기' }));
    await user.click(await screen.findByRole('button', { name: '확인' }));

    expect(await screen.findByText('현재 비밀번호가 일치하지 않습니다.')).toBeInTheDocument();
    expect(body).toEqual({ password: 'wrong1!A', reason: null });
    expect(onSuccess).not.toHaveBeenCalled();
    expect(useAuthStore.getState().status).toBe('authenticated');
  });
});

describe('AgreementSettings', () => {
  it('스위치를 바꾸면 두 동의 값을 함께 보내고 내 정보 캐시를 바꾼다', async () => {
    let body: unknown;
    server.use(
      mock.put(API('/api/auth/v1/members/me/agreements'), async ({ request }) => {
        body = ((await request.json()) as { body: unknown }).body;
        return HttpResponse.json(
          ok({
            isTermsAgreed: 'Y',
            isPrivacyAgreed: 'Y',
            isLocationAgreed: 'Y',
            isMarketingAgreed: 'Y',
          }),
        );
      }),
    );
    const info = myInfo();
    const { user, queryClient } = renderWithProviders(
      <AgreementSettings agreements={info.account.agreements} />,
    );
    queryClient.setQueryData(myInfoKeys.me, info);

    expect(screen.getByRole('switch', { name: /위치기반 서비스/ })).toBeChecked();
    const marketing = screen.getByRole('switch', { name: /마케팅 정보 수신/ });
    expect(marketing).not.toBeChecked();
    await user.click(marketing);

    await waitFor(() =>
      expect(
        queryClient.getQueryData<MyInfo>(myInfoKeys.me)?.account.agreements.isMarketingAgreed,
      ).toBe('Y'),
    );
    expect(body).toEqual({ isLocationAgreed: 'Y', isMarketingAgreed: 'Y' });
  });
});
