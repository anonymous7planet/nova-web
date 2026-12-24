import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  DEFAULT_NOTIFICATION_SETTINGS,
  isNotificationOn,
  useNotificationStore,
} from '../model/notificationStore';
import { STORAGE_PREFIX } from '@/shared/utils/storage';
import { NotificationSettings } from './NotificationSettings';

describe('알림 설정', () => {
  beforeEach(() => {
    localStorage.clear();
    useNotificationStore.getState().reset();
  });

  it('처음에는 전체·공지 켜짐, 이벤트 꺼짐이다', () => {
    render(<NotificationSettings />);
    expect(screen.getByRole('switch', { name: '알림 받기' })).toBeChecked();
    expect(screen.getByRole('switch', { name: '공지사항 알림' })).toBeChecked();
    expect(screen.getByRole('switch', { name: '이벤트·혜택 알림' })).not.toBeChecked();
  });

  it('스위치를 누르면 저장소와 localStorage에 저장된다', async () => {
    render(<NotificationSettings />);
    await userEvent.click(screen.getByRole('switch', { name: '이벤트·혜택 알림' }));

    expect(useNotificationStore.getState().event).toBe(true);
    expect(localStorage.getItem(`${STORAGE_PREFIX}settings.notification`)).toContain(
      '"event":true',
    );
  });

  it('전체 알림을 끄면 항목 스위치가 비활성화된다', async () => {
    render(<NotificationSettings />);
    await userEvent.click(screen.getByRole('switch', { name: '알림 받기' }));

    expect(screen.getByRole('switch', { name: '공지사항 알림' })).toBeDisabled();
    expect(screen.getByRole('switch', { name: '이벤트·혜택 알림' })).toBeDisabled();
    // 항목 값은 그대로 기억한다
    expect(useNotificationStore.getState().notice).toBe(true);
  });
});

describe('isNotificationOn', () => {
  it('전체 알림이 꺼져 있으면 항목이 켜져 있어도 false', () => {
    expect(isNotificationOn({ enabled: false, notice: true, event: true }, 'notice')).toBe(false);
  });

  it('전체 알림과 항목이 모두 켜져야 true', () => {
    expect(isNotificationOn(DEFAULT_NOTIFICATION_SETTINGS, 'notice')).toBe(true);
    expect(isNotificationOn(DEFAULT_NOTIFICATION_SETTINGS, 'event')).toBe(false);
  });
});
