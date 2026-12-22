/**
 * 알림 설정 (전체 알림 · 공지사항 · 이벤트)
 *
 * 전체 알림을 끄면 아래 항목 스위치는 비활성화된다(값은 그대로 기억한다).
 *
 * @example
 * <NotificationSettings />
 */
import { useTranslation } from 'react-i18next';
import { Switch } from '@/shared/ui/Switch';
import { useNotificationStore } from '../model/notificationStore';

export function NotificationSettings() {
  const { t } = useTranslation();
  const { enabled, notice, event, setSetting } = useNotificationStore();

  return (
    <div className="flex flex-col divide-y divide-gray-100">
      <Switch
        label={t('settings.notification.enabled')}
        description={t('settings.notification.enabledDesc')}
        checked={enabled}
        onCheckedChange={(value) => setSetting('enabled', value)}
      />
      <Switch
        className="pt-2"
        label={t('settings.notification.notice')}
        checked={notice}
        disabled={!enabled}
        onCheckedChange={(value) => setSetting('notice', value)}
      />
      <Switch
        className="pt-2"
        label={t('settings.notification.event')}
        checked={event}
        disabled={!enabled}
        onCheckedChange={(value) => setSetting('event', value)}
      />
    </div>
  );
}
