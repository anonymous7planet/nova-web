import { render, screen } from '@testing-library/react';
import { env } from '@/shared/config/env';
import HomePage from './HomePage';

describe('HomePage', () => {
  it('앱 이름을 제목으로, 준비 중 안내를 보여 준다', () => {
    render(<HomePage />);
    expect(screen.getByRole('heading', { level: 1, name: env.appName })).toBeInTheDocument();
    expect(screen.getByText('서비스 소개를 준비하고 있습니다.')).toBeInTheDocument();
  });
});
