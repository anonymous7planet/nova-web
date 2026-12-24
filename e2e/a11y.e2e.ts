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
import { loginByUi } from './support/auth';
import { mockNovaApi } from './support/mockApi';

test.beforeEach(async ({ page }) => {
  await mockNovaApi(page);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} 테마`, () => {
    test.use({ colorScheme });

    test.describe('로그인 전 화면', () => {
      const pages = [
        { path: '/login', heading: '로그인' },
        { path: '/signup', heading: '회원가입' },
        { path: '/find-email', heading: '이메일 찾기' },
        { path: '/reset-password', heading: '비밀번호 찾기' },
        { path: '/settings', heading: '설정' },
        { path: '/examples/list', heading: '목록 화면 예제' },
        { path: '/no-such-page', heading: null },
      ];

      for (const { path, heading } of pages) {
        test(`${path}`, async ({ page }) => {
          await page.goto(path);
          await expect(
            heading ? page.getByRole('heading', { name: heading, level: 1 }) : page.locator('main'),
          ).toBeVisible();
          await expectNoA11yViolations(page);
        });
      }

      test('/reset-password 인증번호 입력 단계', async ({ page }) => {
        await page.goto('/reset-password');
        await page.getByLabel(/이메일/).fill('hong@nova.com');
        await page.getByRole('button', { name: '인증번호 받기' }).click();
        await expect(page.getByLabel(/인증번호/)).toBeVisible();
        await expectNoA11yViolations(page);
      });

      test('/signup 이메일 인증번호 입력 상태', async ({ page }) => {
        await page.goto('/signup');
        await page.getByLabel(/^이메일\s*\*/).fill('new@nova.com');
        await page.getByRole('button', { name: '인증번호 받기' }).click();
        await expect(page.getByLabel(/^인증번호/)).toBeVisible();
        await expectNoA11yViolations(page);
      });

      test('/signup 오류 표시 상태', async ({ page }) => {
        await page.goto('/signup');
        await page.getByRole('button', { name: '다음' }).click();
        await expect(page.getByText('본인인증을 해 주세요.')).toBeVisible();
        await expectNoA11yViolations(page);
      });
    });

    test.describe('로그인 후 화면', () => {
      const pages = [
        { path: '/', heading: null },
        { path: '/me', heading: '내 정보' },
        { path: '/me/edit', heading: '프로필 수정' },
        { path: '/me/photos', heading: '프로필 사진' },
        { path: '/me/password', heading: '비밀번호 변경' },
        { path: '/settings', heading: '설정' },
      ];

      for (const { path, heading } of pages) {
        test(`${path}`, async ({ page }) => {
          await loginByUi(page);
          if (path !== '/') await page.goto(path);
          if (heading) {
            await expect(page.getByRole('heading', { name: heading, level: 1 })).toBeVisible();
          }
          // 서버 응답(내 정보·사진)이 화면에 다 그려진 뒤 검사한다
          await page.waitForLoadState('networkidle');
          await expectNoA11yViolations(page);
        });
      }
    });
  });
}
