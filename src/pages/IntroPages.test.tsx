import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import AppPage from './AppPage';
import HowPage from './HowPage';

describe('만남 방식', () => {
  it('친구찾기·소개팅/맞선 순서와 안전 장치, FAQ 링크를 보여 준다', () => {
    renderWithProviders(<HowPage />);
    expect(screen.getByRole('heading', { level: 1, name: '만남 방식' })).toBeInTheDocument();
    // 번역 키가 빠지면 화면에 키 이름이 그대로 나온다
    expect(screen.queryByText(/how\./)).not.toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(8);
    expect(screen.getByRole('heading', { level: 2, name: '친구찾기' })).toBeInTheDocument();
    expect(screen.getByText('준비 중')).toBeInTheDocument();
    expect(screen.getByText(/신청하면 확인을 거쳐 시작합니다/)).toBeInTheDocument();
    expect(screen.queryByText(/술모임|보증금/)).not.toBeInTheDocument();
    // 이상형에는 "상관없음" 선택지가 없다 (F-09)
    expect(screen.queryByText(/상관없음/)).not.toBeInTheDocument();
    expect(screen.getByText(/묶음별로 모두 정합니다/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: '소개팅·맞선' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '하루 3명까지 자동 소개' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '자주 묻는 질문 보기' })).toHaveAttribute(
      'href',
      '/faq',
    );
  });
});

describe('앱 소개', () => {
  it('기능과 "출시 준비 중" 설치 안내를 보여 주고, 설치 링크는 없다', () => {
    renderWithProviders(<AppPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Nova 앱' })).toBeInTheDocument();
    expect(screen.getByText('준비 중')).toBeInTheDocument();
    // 앱에 있는 기능에는 배지를 붙이지 않고, 모임 친구 요청만 설명에서 준비 중이라고 알린다 (F-33)
    expect(screen.queryByText('친구찾기 준비 중')).not.toBeInTheDocument();
    expect(screen.getByText(/확정자에게 보내는 요청은 준비 중입니다/)).toBeInTheDocument();
    expect(screen.getByText('친구 요청 소식을 모아 봅니다.')).toBeInTheDocument();
    expect(screen.getByText('설치는 출시 후에 할 수 있습니다')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
