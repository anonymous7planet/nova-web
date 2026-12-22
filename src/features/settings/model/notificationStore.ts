/**
 * 알림 설정 저장소
 *
 * nova-api에 알림 설정 API가 아직 없어서 **이 기기(localStorage)에만** 저장한다.
 * 서버 API가 생기면 이 저장소 대신 useQuery·useMutation으로 바꾼다.
 *
 * - `enabled`: 전체 알림. 끄면 아래 항목도 모두 받지 않는다
 * - `notice`: 공지사항 알림
 * - `event`: 이벤트·혜택 알림
 *
 * @example
 * const enabled = useNotificationStore((s) => s.enabled);
 * const setSetting = useNotificationStore((s) => s.setSetting);
 * setSetting('notice', false);
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { STORAGE_PREFIX } from '@/shared/utils/storage';

export interface NotificationSettings {
  enabled: boolean;
  notice: boolean;
  event: boolean;
}

export type NotificationSettingKey = keyof NotificationSettings;

/** 처음 설치했을 때 값 */
export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: true,
  notice: true,
  event: false,
};

interface NotificationState extends NotificationSettings {
  setSetting: (key: NotificationSettingKey, value: boolean) => void;
  reset: () => void;
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set) => ({
      ...DEFAULT_NOTIFICATION_SETTINGS,
      setSetting: (key, value) => set({ [key]: value }),
      reset: () => set(DEFAULT_NOTIFICATION_SETTINGS),
    }),
    {
      name: `${STORAGE_PREFIX}settings.notification`,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ enabled, notice, event }) => ({ enabled, notice, event }),
    },
  ),
);

/**
 * 실제로 알림을 받는지. 전체 알림이 꺼져 있으면 항목 값과 상관없이 false
 *
 * @example
 * isNotificationOn({ enabled: false, notice: true, event: true }, 'notice'); // false
 */
export function isNotificationOn(
  settings: NotificationSettings,
  key: Exclude<NotificationSettingKey, 'enabled'>,
): boolean {
  return settings.enabled && settings[key];
}
