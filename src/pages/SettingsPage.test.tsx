import { screen, within } from '@testing-library/react';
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

  it('언어를 바꾸면 화면 글자가 바뀐다', async () => {
    const { user } = renderWithProviders(<SettingsPage />);
    await user.selectOptions(screen.getByRole('combobox', { name: /언어/ }), 'en');
    expect(await screen.findByRole('heading', { name: 'Settings', level: 1 })).toBeInTheDocument();
  });
});
