import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Toaster } from 'sonner';
import { renderWithProviders } from '@/test/render';
import { PwaUpdatePrompt } from './PwaUpdatePrompt';

// 서비스 워커 등록(가상 모듈)을 흉내 낸다
const pwa = vi.hoisted(() => ({ needRefresh: false, update: vi.fn(async () => {}) }));
vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({
    needRefresh: [pwa.needRefresh, vi.fn()],
    offlineReady: [false, vi.fn()],
    updateServiceWorker: pwa.update,
  }),
}));

describe('PwaUpdatePrompt', () => {
  beforeEach(() => {
    pwa.needRefresh = false;
    pwa.update.mockClear();
  });

  it('새 버전이 없으면 아무것도 보여 주지 않는다', () => {
    renderWithProviders(
      <>
        <Toaster />
        <PwaUpdatePrompt />
      </>,
    );
    expect(screen.queryByText('새 버전이 있습니다.')).not.toBeInTheDocument();
  });

  it('새 버전이 있으면 토스트를 띄우고, 새로고침을 누르면 새 버전으로 바꾼다', async () => {
    pwa.needRefresh = true;
    renderWithProviders(
      <>
        <Toaster />
        <PwaUpdatePrompt />
      </>,
    );
    expect(await screen.findByText('새 버전이 있습니다.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '새로고침' }));
    expect(pwa.update).toHaveBeenCalledWith(true);
  });
});
