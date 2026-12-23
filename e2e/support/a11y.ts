/**
 * 접근성(a11y) 자동 검사 도우미
 *
 * axe-core: 화면을 훑어 접근성 규칙(WCAG 2.1 AA) 위반을 찾아 주는 표준 도구.
 * 라벨 없는 입력칸, 글자와 배경의 색 대비 부족, 이름 없는 버튼 등을 잡는다.
 *
 * @example
 * await page.goto('/login');
 * await expectNoA11yViolations(page);
 *
 * // 특정 영역만 검사하거나 빼기
 * await expectNoA11yViolations(page, { exclude: ['.third-party-widget'] });
 */
import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

/** 검사할 규칙 묶음: WCAG 2.0·2.1 A/AA (국내 KWCAG 도 이 기준을 따른다) */
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

export interface A11yOptions {
  /** 검사에서 뺄 영역 (CSS 선택자) */
  exclude?: string[];
}

/** 화면에 접근성 위반이 없어야 한다. 있으면 규칙·설명·위치를 실패 메시지로 보여 준다 */
export async function expectNoA11yViolations(page: Page, options: A11yOptions = {}) {
  let builder = new AxeBuilder({ page }).withTags(WCAG_TAGS);
  for (const selector of options.exclude ?? []) builder = builder.exclude(selector);

  const { violations } = await builder.analyze();
  const report = violations.map((v) => ({
    rule: v.id,
    impact: v.impact,
    help: v.help,
    targets: v.nodes.map((node) => node.target.join(' ')),
  }));

  expect(report, `접근성 위반 ${report.length}건 (${page.url()})`).toEqual([]);
}
