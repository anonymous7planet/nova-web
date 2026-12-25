import { render, screen } from '@testing-library/react';
import HomePage from './HomePage';

const settings = vi.hoisted(() => ({ signupUrl: '' }));
vi.mock('@/shared/config/env', async (importOriginal) => {
  const original = await importOriginal<typeof EnvModule>();
  return {
    ...original,
    env: {
      ...original.env,
      get signupUrl() {
        return settings.signupUrl;
      },
    },
  };
});
import type * as EnvModule from '@/shared/config/env';

describe('HomePage (소개 페이지)', () => {
  beforeEach(() => {
    settings.signupUrl = '';
  });

  it('제목, 특징 4개, 이용 순서 3단계, 안내 문구를 보여 준다', () => {
    render(<HomePage />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      '믿을 수 있는 만남을 준비합니다',
    );
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(7);
    expect(screen.getByText(/만 19세 미만에게는 회원을 소개하지 않습니다/)).toBeInTheDocument();
  });

  it('가입 주소가 없으면 링크 대신 "곧 만나요" 를 보여 준다', () => {
    render(<HomePage />);
    expect(screen.getByText('곧 만나요')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '가입하기' })).not.toBeInTheDocument();
  });

  it('가입 주소가 있으면 "가입하기" 링크가 그 주소로 간다', () => {
    settings.signupUrl = 'https://app.example.com';
    render(<HomePage />);
    expect(screen.getByRole('link', { name: '가입하기' })).toHaveAttribute(
      'href',
      'https://app.example.com',
    );
  });
});
