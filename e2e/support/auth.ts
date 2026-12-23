/**
 * E2E 로그인 도우미
 *
 * @example
 * await loginByUi(page);   // 로그인 화면에서 로그인하고 홈이 보일 때까지 기다린다
 */
import { expect, type Page } from '@playwright/test';
import { VALID_PASSWORD } from './mockApi';

/** 로그인 화면에서 실제로 입력해 로그인한다 (가짜 API 가 등록되어 있어야 한다) */
export async function loginByUi(page: Page, email = 'hong@nova.com') {
  await page.goto('/login');
  await page.getByRole('textbox', { name: /^이메일/ }).fill(email);
  await page
    .getByLabel(/^비밀번호/)
    .and(page.locator('input'))
    .fill(VALID_PASSWORD);
  await page.getByRole('button', { name: '로그인', exact: true }).click();
  await expect(page.getByText('홍길동님, 환영합니다')).toBeVisible();
}
