/**
 * 로그인 흐름 E2E: 로그인 화면 → 홈 → 내 정보 → 로그아웃
 *
 * 실행: npm run e2e -- e2e/auth.e2e.ts
 */
import { expect, test } from '@playwright/test';
import { mockNovaApi, VALID_PASSWORD } from './support/mockApi';

test.beforeEach(async ({ page }) => {
  await mockNovaApi(page);
});

test('로그인하지 않고 내 정보에 들어가면 로그인 화면으로 보낸다', async ({ page }) => {
  await page.goto('/me');

  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole('heading', { name: '로그인' })).toBeVisible();
});

test('비밀번호가 틀리면 로그인 화면에 머물며 오류를 보여 준다', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('textbox', { name: /^이메일/ }).fill('hong@nova.com');
  await page
    .getByLabel(/^비밀번호/)
    .and(page.locator('input'))
    .fill('wrong-password');
  await page.getByRole('button', { name: '로그인', exact: true }).click();

  await expect(page.getByText('아이디 또는 비밀번호가 올바르지 않습니다.')).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
});

test('로그인 → 홈 → 내 정보 → 로그아웃', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('textbox', { name: /^이메일/ }).fill('hong@nova.com');
  await page
    .getByLabel(/^비밀번호/)
    .and(page.locator('input'))
    .fill(VALID_PASSWORD);
  await page.getByRole('button', { name: '로그인', exact: true }).click();

  // 홈: 환영 문구
  await expect(page.getByText('홍길동님, 환영합니다')).toBeVisible();

  // 내 정보: 서버에서 받은 정보와 사진
  await page.goto('/me');
  await expect(page.getByRole('heading', { name: '내 정보' })).toBeVisible();
  await expect(page.getByText('hong@nova.com')).toBeVisible();
  await expect(page.getByRole('img', { name: /^사진 \d$/ })).toHaveCount(3);

  // 로그아웃하면 다시 로그인 화면
  await page.getByRole('button', { name: '로그아웃', exact: true }).click();
  await expect(page).toHaveURL(/\/login/);
});
