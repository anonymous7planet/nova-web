import { act, renderHook } from '@testing-library/react';
import { isStandaloneDisplay, useInstallPrompt } from './useInstallPrompt';

/** 브라우저가 주는 설치 이벤트 흉내 */
function firePrompt(outcome: 'accepted' | 'dismissed' = 'accepted') {
  const event = new Event('beforeinstallprompt', { cancelable: true });
  const prompt = vi.fn(async () => {});
  Object.assign(event, { prompt, userChoice: Promise.resolve({ outcome }) });
  act(() => {
    window.dispatchEvent(event);
  });
  return { event, prompt };
}

describe('useInstallPrompt', () => {
  it('설치 이벤트가 없으면 설치할 수 없고, install() 은 unavailable', async () => {
    const { result } = renderHook(() => useInstallPrompt());
    expect(result.current.canInstall).toBe(false);
    await expect(result.current.install()).resolves.toBe('unavailable');
  });

  it('설치 이벤트를 잡아 두고(기본 안내는 막음) install() 로 설치 창을 띄운다', async () => {
    const { result } = renderHook(() => useInstallPrompt());
    const { event, prompt } = firePrompt('accepted');

    expect(event.defaultPrevented).toBe(true);
    expect(result.current.canInstall).toBe(true);

    let outcome;
    await act(async () => {
      outcome = await result.current.install();
    });
    expect(prompt).toHaveBeenCalledOnce();
    expect(outcome).toBe('accepted');
    // 설치 창은 한 번만 띄울 수 있다
    expect(result.current.canInstall).toBe(false);
  });

  it('설치가 끝나면(appinstalled) 설치됨으로 바뀐다', () => {
    const { result } = renderHook(() => useInstallPrompt());
    firePrompt();
    act(() => {
      window.dispatchEvent(new Event('appinstalled'));
    });
    expect(result.current.isInstalled).toBe(true);
    expect(result.current.canInstall).toBe(false);
  });

  it('isStandaloneDisplay: 홈 화면 아이콘으로 열었으면 true', () => {
    const original = window.matchMedia;
    window.matchMedia = vi.fn(
      (query: string) => ({ matches: query === '(display-mode: standalone)' }) as MediaQueryList,
    );
    expect(isStandaloneDisplay()).toBe(true);
    window.matchMedia = original;
  });
});
