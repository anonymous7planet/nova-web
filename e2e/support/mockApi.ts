/**
 * E2E 용 가짜 nova-api (`page.route`). 데이터는 Vitest 의 가짜 데이터와 함께 쓴다.
 */
import type { Page } from '@playwright/test';
import { FAQS, NOTICE_DETAIL, NOTICES } from '../../src/test/msw/site';

const ok = (data: unknown) => ({ json: { success: true, data, error: null } });

export async function mockApi(page: Page): Promise<void> {
  await page.route('**/api/system/v1/notices?*', (route) =>
    route.fulfill(ok({ content: NOTICES, page: 0, totalPages: 1 })),
  );
  await page.route('**/api/system/v1/notices/*', (route) => route.fulfill(ok(NOTICE_DETAIL)));
  await page.route('**/api/system/v1/faqs?*', (route) => route.fulfill(ok(FAQS)));
  await page.route('**/api/system/v1/displays?*', (route) =>
    route.fulfill(ok({ popups: [], banners: [] })),
  );
}
