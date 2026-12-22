/**
 * 화면(route)마다 붙이는 추가 정보 (React Router 의 `handle`)
 *
 * 공통 틀(RootLayout)이 지금 화면의 handle 을 읽어 모양을 바꾼다.
 *
 * @example
 * // router.tsx
 * { path: '/login', handle: { hideHeaderActions: true } satisfies RouteHandle, lazy: ... }
 */
export interface RouteHandle {
  /** 상단 바 오른쪽 버튼(내 정보·로그인·설정)을 숨긴다. 로그인·회원가입처럼 흐름에 집중할 화면에 쓴다 */
  hideHeaderActions?: boolean;
}

/** handle 값이 RouteHandle 모양인지 확인 (handle 은 unknown 이라 안전하게 꺼내 쓴다) */
export function isRouteHandle(value: unknown): value is RouteHandle {
  return typeof value === 'object' && value !== null;
}
