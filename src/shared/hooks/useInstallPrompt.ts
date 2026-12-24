/**
 * 앱 설치(홈 화면에 추가) 버튼용 훅
 *
 * Android Chrome·Edge 같은 브라우저는 설치할 수 있을 때 `beforeinstallprompt` 이벤트를 준다.
 * 이 훅은 그 이벤트를 잡아 두었다가 `install()` 을 부르면 브라우저 설치 창을 띄운다.
 * iPhone Safari 는 이 이벤트가 없다 → `canInstall` 이 false 이므로 "공유 → 홈 화면에 추가" 안내를 보여 준다.
 *
 * @returns
 * - `canInstall`: 지금 설치 창을 띄울 수 있는지
 * - `isInstalled`: 이미 앱으로 실행 중인지 (홈 화면 아이콘으로 열었는지)
 * - `install()`: 설치 창을 띄운다. 사용자가 설치하면 `'accepted'`, 아니면 `'dismissed'`
 *
 * @example
 * const { canInstall, isInstalled, install } = useInstallPrompt();
 * if (canInstall) return <Button onClick={() => void install()}>앱 설치</Button>;
 */
import { useCallback, useEffect, useState } from 'react';

/** 브라우저 설치 이벤트 (표준 타입에 아직 없음) */
export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type InstallOutcome = 'accepted' | 'dismissed' | 'unavailable';

/** 홈 화면 아이콘으로 열었는지 (설치된 앱으로 실행 중) */
export function isStandaloneDisplay(): boolean {
  if (typeof window === 'undefined') return false;
  const ios = (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  return ios || (window.matchMedia?.('(display-mode: standalone)').matches ?? false);
}

export function useInstallPrompt() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(isStandaloneDisplay);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault(); // 브라우저 기본 설치 안내 대신 우리 버튼을 쓴다
      setPromptEvent(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setPromptEvent(null);
      setIsInstalled(true);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = useCallback(async (): Promise<InstallOutcome> => {
    if (!promptEvent) return 'unavailable';
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    setPromptEvent(null); // 설치 창은 한 번만 띄울 수 있다
    return outcome;
  }, [promptEvent]);

  return { canInstall: promptEvent !== null && !isInstalled, isInstalled, install };
}
