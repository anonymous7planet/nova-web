/**
 * E2E 용 가짜 nova-api
 *
 * 브라우저가 보내는 `/api/**` 요청을 Playwright `page.route` 로 가로채 정해 둔 응답을 돌려준다.
 * 응답 데이터는 Vitest 가짜 API(`src/test/msw`)와 같은 것을 써서 두 테스트가 어긋나지 않게 한다.
 *
 * @example
 * test.beforeEach(async ({ page }) => {
 *   await mockNovaApi(page);
 * });
 *
 * // 특정 API 만 다른 응답으로 바꾸기 (나중에 등록한 것이 먼저 쓰인다)
 * await page.route('**\/api/auth/v1/members/me', (route) => route.fulfill({ status: 500 }));
 */
import type { Page, Route } from '@playwright/test';
import { ENUM_CODES } from '../../src/test/msw/codes';
import { fail, ok, tokenInfo } from '../../src/test/msw/fixtures';
import { myInfo, PROFILE_IMAGES } from '../../src/test/msw/member';

/** 로그인에 성공하는 비밀번호 (Vitest 가짜 API 와 같음) */
export const VALID_PASSWORD = 'password1!';

/** 1×1 PNG (사진 보기 응답용) */
const PIXEL_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

function json(route: Route, body: unknown, status = 200) {
  return route.fulfill({ status, contentType: 'application/json', json: body });
}

/** 요청 본문의 `body` (nova-api 요청 형식: `{ body: {...} }`) */
function bodyOf<T>(route: Route): T {
  return (route.request().postDataJSON() as { body: T }).body;
}

/** nova-api 요청인지 (주소가 /api/ 로 시작) */
const isApi = (url: URL) => url.pathname.startsWith('/api/');

/** 모든 기본 가짜 API 를 등록한다 */
export async function mockNovaApi(page: Page) {
  // 아래에 없는 API 를 부르면 바로 알 수 있게 404 로 끝낸다 (실제 서버로 나가지 않음)
  // '**\/api/**' 로 쓰면 개발 서버의 소스 파일(/src/shared/api/...)까지 막히므로 주소 앞부분으로 고른다
  await page.route(isApi, (route) =>
    json(route, fail({ code: 'E2E-404', message: `가짜 API 없음: ${route.request().url()}` }), 404),
  );

  await page.route('**/api/auth/v1/login', (route) => {
    const body = bodyOf<{ email: string; password: string }>(route);
    if (body.password !== VALID_PASSWORD) {
      return json(
        route,
        fail({ code: 'AUTH-400-03', message: '아이디 또는 비밀번호가 올바르지 않습니다.' }),
        400,
      );
    }
    return json(
      route,
      ok({ email: body.email, name: '홍길동', gender: 'M', tokenInfo: tokenInfo() }),
    );
  });
  await page.route('**/api/auth/v1/token/refresh', (route) =>
    json(route, ok({ tokenInfo: tokenInfo('refreshed') })),
  );
  await page.route('**/api/auth/v1/logout', (route) => json(route, ok(null)));
  await page.route('**/api/auth/v1/logout/all', (route) => json(route, ok(null)));

  // 가입하면 바로 로그인된다 (응답 = 로그인 응답)
  // 가입 가능 여부: 모두 자리 있음
  await page.route('**/api/auth/v1/signup/availability', (route) =>
    json(
      route,
      ok({
        maleAvailable: true,
        femaleAvailable: true,
        otherAvailable: true,
        dailyAvailable: true,
      }),
    ),
  );
  // 가입 이메일 인증: 아무 번호나 통과
  await page.route('**/api/auth/v1/signup/email/code', (route) => json(route, ok(null)));
  await page.route('**/api/auth/v1/signup/email/verify', (route) =>
    json(route, ok({ emailVerificationToken: 'e2e-email-token' })),
  );
  await page.route('**/api/auth/v1/signup', (route) => {
    const body = bodyOf<{ email: string; name: string; gender: string }>(route);
    return json(
      route,
      ok({ email: body.email, name: body.name, gender: body.gender, tokenInfo: tokenInfo() }),
    );
  });

  // 비밀번호 찾기: 인증번호 받기·새 비밀번호 저장 (가입 여부와 상관없이 성공)
  await page.route('**/api/auth/v1/password/reset/code', (route) => json(route, ok(null)));
  await page.route('**/api/auth/v1/password/reset', (route) => json(route, ok(null)));
  await page.route('**/api/auth/v1/members/me', (route) => json(route, ok(myInfo())));
  await page.route('**/api/auth/v1/members/me/profile-images', (route) =>
    json(route, ok(PROFILE_IMAGES)),
  );
  await page.route('**/api/auth/v1/members/*/profile-images/*', (route) =>
    route.fulfill({ status: 200, contentType: 'image/png', body: PIXEL_PNG }),
  );

  await page.route('**/api/system/v1/codes/enums/*', (route) => {
    const name = new URL(route.request().url()).pathname.split('/').pop() ?? '';
    const group = ENUM_CODES[name];
    return group
      ? json(route, ok(group))
      : json(route, fail({ code: 'SYS-404-01', message: '코드 없음' }), 404);
  });
}

/** 사진 올리기용 가짜 PNG 파일 `count` 장 */
export function pngFiles(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    name: `photo-${i + 1}.png`,
    mimeType: 'image/png',
    buffer: PIXEL_PNG,
  }));
}
