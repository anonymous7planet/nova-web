import { localStore } from '@/shared/utils/storage';

const key = (displayId: number) => `display:hidden:${displayId}`;

/**
 * "오늘 하루 보지 않기": 이 브라우저에서 오늘 자정까지 숨긴다.
 *
 * @example hideToday(3); isHidden(3); // true
 */
export function hideToday(displayId: number, now = new Date()): void {
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  localStore.set(key(displayId), true, { ttl: midnight.getTime() - now.getTime() });
}

/** 오늘 숨긴 것인지 */
export function isHidden(displayId: number): boolean {
  return localStore.get<boolean>(key(displayId)) === true;
}

/**
 * 링크 주소 검사. 사이트 안 주소(`/...`)와 https 만 허용한다 (`javascript:` 같은 값 차단).
 *
 * @example
 * toSafeLink('/notices'); // { internal: true, url: '/notices' }
 * toSafeLink('javascript:alert(1)'); // null
 */
export function toSafeLink(url: string | null): { internal: boolean; url: string } | null {
  if (!url) return null;
  // `//other.com`, `/\other.com` 은 브라우저가 다른 사이트로 해석한다
  if (/^\/(?![/\\])/.test(url)) return { internal: true, url };
  return url.startsWith('https://') ? { internal: false, url } : null;
}
