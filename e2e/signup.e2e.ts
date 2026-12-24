/**
 * 회원가입 흐름 E2E: 7단계를 모두 채워 가입하고, 사진을 올린 뒤 홈으로 간다
 *
 * 실행: npm run e2e -- e2e/signup.e2e.ts
 */
import { expect, test, type Page } from '@playwright/test';
import { mockNovaApi, pngFiles } from './support/mockApi';

/** 단계 제목이 지금 단계로 표시될 때까지 기다린다 */
async function expectStep(page: Page, title: string) {
  await expect(page.getByText(title, { exact: true })).toHaveAttribute('aria-current', 'step');
}

/** 라디오 묶음 안에서 고른다 (흡연·음주 둘 다 "예/아니오" 라서) */
async function pickRadio(page: Page, group: string, option: string) {
  await page.getByRole('radiogroup', { name: group }).getByRole('radio', { name: option }).check();
}

const next = (page: Page) => page.getByRole('button', { name: '다음' }).click();

test.beforeEach(async ({ page }) => {
  await mockNovaApi(page);
});

test('7단계를 채워 가입하면 사진을 올리고 홈으로 간다', async ({ page }) => {
  let uploadedPhotos = false;
  await page.route('**/api/auth/v1/members/me/profile-images', async (route) => {
    if (route.request().method() === 'PUT') uploadedPhotos = true;
    await route.fallback();
  });

  await page.goto('/signup');

  // 1. 계정 정보
  await expectStep(page, '1. 계정 정보');
  await page.getByLabel(/^이메일\s*\*/).fill('new@nova.com');
  await page.getByRole('button', { name: '인증번호 받기' }).click();
  await page.getByLabel(/^인증번호/).fill('123456');
  await page.getByRole('button', { name: '확인' }).click();
  await expect(page.getByText(/이메일 인증 완료/)).toBeVisible();
  await page.getByLabel(/^비밀번호\s*\*/).fill('Nova1234!');
  await page.getByLabel(/^비밀번호 확인/).fill('Nova1234!');
  await page.getByLabel(/^이름/).fill('홍길동');
  await page.getByLabel(/^휴대폰 번호/).fill('010-1234-5678');
  await page.getByRole('button', { name: '본인인증 하기' }).click();
  await expect(page.getByText(/본인인증 완료/)).toBeVisible();
  await page.getByLabel(/^시\/도/).selectOption('서울특별시');
  await page.getByLabel(/^구\/군/).fill('강남구');
  await next(page);

  // 2. 기본 프로필 (선택 상자 목록은 서버 코드 API 에서 온다)
  await expectStep(page, '2. 기본 프로필');
  await page.getByLabel(/^닉네임/).fill('길동이');
  await page.getByLabel(/^생년월일/).fill('1990-01-01');
  await page.getByRole('radio', { name: '남성' }).check();
  await page.getByLabel(/^키/).fill('175.5');
  await page.getByLabel(/^체형/).selectOption({ label: '보통' });
  await page.getByLabel(/^MBTI/).selectOption({ label: 'ISTJ' });
  await page.getByLabel(/^혈액형/).selectOption({ label: 'A형 Rh+' });
  await next(page);

  // 3. 학력·직업
  await expectStep(page, '3. 학력·직업');
  await page.getByLabel(/^최종 학력/).selectOption({ label: '대학교 졸업' });
  await page.getByLabel(/^직업군/).selectOption({ label: '일반 직장인' });
  await page.getByLabel(/^상세 직업/).fill('개발자');
  await page.getByLabel(/^연 소득/).selectOption({ label: '비공개' });
  await next(page);

  // 4. 생활·가족
  await expectStep(page, '4. 생활·가족');
  await page.getByLabel(/^종교/).selectOption({ label: '무교' });
  await pickRadio(page, '흡연', '아니오');
  await pickRadio(page, '음주', '예');
  await page.getByLabel(/^주량/).fill('1.5');
  await page.getByLabel(/^결혼 여부/).selectOption({ label: '미혼' });
  await pickRadio(page, '자녀 여부', '아니오');
  await page.getByLabel(/^결혼 계획/).selectOption({ label: '1년 이내' });
  await page.getByLabel(/^형제 관계/).selectOption({ label: '첫째' });
  await next(page);

  // 5. 관심사·소개
  await expectStep(page, '5. 관심사·소개');
  // 관심사는 칩 모양(체크박스는 숨김)이라 사람처럼 글자를 누른다
  await page.getByText('여행', { exact: true }).click();
  await page.getByText('영화', { exact: true }).click();
  await expect(page.getByRole('checkbox', { name: '여행' })).toBeChecked();
  await page.getByLabel(/^제목/).fill('안녕하세요');
  await page.getByLabel(/^내용/).fill('반갑습니다.');
  await next(page);

  // 6. 프로필 사진 (3장)
  await expectStep(page, '6. 프로필 사진');
  await page.locator('input[type="file"]').setInputFiles(pngFiles(3));
  await next(page);

  // 7. 약관 동의 → 가입하기
  await expectStep(page, '7. 약관 동의');
  await page.getByRole('checkbox', { name: '전체 동의' }).check();
  await page.getByRole('button', { name: '가입하기' }).click();

  // 가입 → 로그인 → 사진 올리기 → 홈
  await expect(page.getByText('홍길동님, 환영합니다')).toBeVisible();
  expect(uploadedPhotos).toBe(true);
});

test('비어 있는 채로 "다음" 을 누르면 1단계에 머물며 오류를 보여 준다', async ({ page }) => {
  await page.goto('/signup');
  await next(page);

  await expect(page.getByText('본인인증을 해 주세요.')).toBeVisible();
  await expectStep(page, '1. 계정 정보');
});
