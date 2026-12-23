import { act, screen, within } from '@testing-library/react';
import { useAuthStore } from '@/features/auth';
import i18n from '@/shared/i18n';
import { renderWithProviders } from '@/test/render';
import SettingsPage from './SettingsPage';

describe('SettingsPage', () => {
  afterEach(async () => {
    await i18n.changeLanguage('ko');
  });

  it('언어·알림·앱 정보 구역이 있다', () => {
    renderWithProviders(<SettingsPage />);
    expect(screen.getByRole('heading', { name: '설정', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: '언어' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: '알림' })).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: '알림 받기' })).toBeInTheDocument();
  });

  it('앱 정보에 버전을 v 숫자 형식으로 보여 준다', () => {
    renderWithProviders(<SettingsPage />);
    const appInfo = screen.getByRole('region', { name: '앱 정보' });
    expect(within(appInfo).getByText(/^v\d+\.\d+\.\d+/)).toBeInTheDocument();
  });

  it('앱 설치: 브라우저가 설치 창을 줄 수 없으면 직접 추가 방법을 안내한다', () => {
    renderWithProviders(<SettingsPage />);
    const install = screen.getByRole('region', { name: '앱 설치' });
    expect(within(install).getByText(/홈 화면에 추가/)).toBeInTheDocument();
    expect(within(install).queryByRole('button')).not.toBeInTheDocument();
  });

  it('앱 설치: 브라우저가 설치 이벤트를 주면 "홈 화면에 추가" 버튼으로 설치 창을 띄운다', async () => {
    const { user } = renderWithProviders(<SettingsPage />);
    const prompt = vi.fn(async () => {});
    const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt,
      userChoice: Promise.resolve({ outcome: 'accepted' as const }),
    });
    act(() => {
      window.dispatchEvent(event);
    });

    const install = screen.getByRole('region', { name: '앱 설치' });
    await user.click(within(install).getByRole('button', { name: '홈 화면에 추가' }));
    expect(prompt).toHaveBeenCalledOnce();
  });

  it('언어를 바꾸면 화면 글자가 바뀐다', async () => {
    const { user } = renderWithProviders(<SettingsPage />);
    await user.selectOptions(screen.getByRole('combobox', { name: /언어/ }), 'en');
    expect(await screen.findByRole('heading', { name: 'Settings', level: 1 })).toBeInTheDocument();
  });

  it('로그인 전에는 선택 약관 구역을 숨긴다', () => {
    useAuthStore.setState({ user: null, status: 'unauthenticated' });
    renderWithProviders(<SettingsPage />);
    expect(screen.queryByRole('region', { name: '선택 약관 동의' })).not.toBeInTheDocument();
  });

  it('로그인하면 서버에서 받은 선택 약관 동의 상태를 보여 준다', async () => {
    useAuthStore.setState({
      user: { email: 'hong@nova.com', name: '홍길동', gender: 'M' },
      status: 'authenticated',
    });
    renderWithProviders(<SettingsPage />);
    const region = screen.getByRole('region', { name: '선택 약관 동의' });
    expect(await within(region).findByRole('switch', { name: /위치기반 서비스/ })).toBeChecked();
    expect(within(region).getByRole('switch', { name: /마케팅 정보 수신/ })).not.toBeChecked();
    useAuthStore.setState({ user: null, status: 'unauthenticated' });
  });
});
