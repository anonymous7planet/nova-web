/**
 * 접근성 자동 검사 E2E: 주요 화면을 axe 로 훑어 WCAG 2.1 AA 위반이 없는지 본다
 *
 * 밝은 테마·어두운 테마 둘 다 검사한다 (기기 설정을 흉내 내는 colorScheme, 앱 기본값은 "기기 설정 따르기").
 *
 * 실행: npm run e2e -- e2e/a11y.e2e.ts
 * 위반이 나오면 실패 메시지의 rule(규칙)·help(설명)·targets(위치)를 보고 고친다.
 */
import { expect, test } from '@playwright/test';
import { expectNoA11yViolations } from './support/a11y';
import { mockApi } from './support/mockApi';

const pages = [
  '/',
  '/how',
  '/app',
  '/notices',
  '/notices/2',
  '/faq',
  '/inquiry',
  '/inquiry/lookup',
  '/error',
  '/no-such-page',
];

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} 테마`, () => {
    test.use({ colorScheme });

    for (const path of pages) {
      test(`${path}`, async ({ page }) => {
        await mockApi(page);
        await page.goto(path);
        await expect(page.locator('main h1, main h2').first()).toBeVisible();
        await expectNoA11yViolations(page);
      });
    }
  });
}
