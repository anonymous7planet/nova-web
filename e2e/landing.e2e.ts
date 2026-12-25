/**
 * 소개 페이지 E2E: 첫 화면 내용과 언어 바꾸기
 */
import { expect, test } from '@playwright/test';

test('소개 페이지를 보여 주고, 언어를 바꿀 수 있다', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    '믿을 수 있는 만남을 준비합니다',
  );
  await page.getByRole('combobox', { name: '언어' }).selectOption('en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Meeting people you can trust');
});
