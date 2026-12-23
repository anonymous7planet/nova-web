/**
 * 새 버전 알림 (PWA 서비스 워커)
 *
 * 배포로 새 버전이 올라오면 "새 버전이 있습니다 [새로고침]" 토스트를 띄운다.
 * 사용자가 누르면 새 서비스 워커로 바꾸고 화면을 다시 읽는다. 누르지 않으면 다음 방문 때 바뀐다.
 * 열어 둔 채로 오래 쓰는 경우를 위해 1시간마다 새 버전을 확인한다.
 *
 * 개발 서버(`npm run dev`)에서는 서비스 워커가 없으므로 아무것도 하지 않는다.
 *
 * @example
 * // AppProviders 안 (토스트·번역을 쓰므로)
 * <PwaUpdatePrompt />
 */
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useRegisterSW } from 'virtual:pwa-register/react';

/** 새 버전 확인 간격 (1시간) */
export const PWA_UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000;
const TOAST_ID = 'pwa-update';

export function PwaUpdatePrompt() {
  const { t } = useTranslation();
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      setInterval(() => void registration.update(), PWA_UPDATE_CHECK_INTERVAL_MS);
    },
  });

  useEffect(() => {
    if (!needRefresh) return;
    toast.info(t('pwa.updateReady'), {
      id: TOAST_ID,
      duration: Infinity,
      action: { label: t('pwa.reload'), onClick: () => void updateServiceWorker(true) },
    });
  }, [needRefresh, t, updateServiceWorker]);

  return null;
}
