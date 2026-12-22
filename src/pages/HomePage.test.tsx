import { screen } from '@testing-library/react';
import { useAuthStore } from '@/features/auth';
import { renderWithProviders } from '@/test/render';
import HomePage from './HomePage';

describe('HomePage', () => {
  it('로그인한 사용자 이름으로 환영 인사를 한다', () => {
    useAuthStore.setState({
      user: { email: 'hong@nova.com', name: '홍길동', gender: 'M' },
      status: 'authenticated',
    });
    renderWithProviders(<HomePage />);
    expect(screen.getByRole('heading', { name: '홍길동님, 환영합니다' })).toBeInTheDocument();
  });

  it('오늘 날짜를 YYYY-MM-DD 형식으로 보여 준다', () => {
    renderWithProviders(<HomePage />);
    expect(screen.getByText(/오늘 · \d{4}-\d{2}-\d{2}/)).toBeInTheDocument();
  });

  it('바로가기에 내 정보(/me) 링크가 있다', () => {
    renderWithProviders(<HomePage />);
    expect(screen.getByRole('link', { name: /내 정보/ })).toHaveAttribute('href', '/me');
  });
});
