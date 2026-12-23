/**
 * Playwright 설정 (E2E 테스트: 실제 브라우저를 자동으로 조작해 화면 흐름을 검사)
 *
 * - 💰 CI 에서는 돌리지 않는다. 내 PC 에서만 `npm run e2e` 로 실행한다.
 * - 개발 서버(3100 포트)를 자동으로 띄우고, API 는 `e2e/support/mockApi.ts` 가 가로챈다.
 *   (nova-api 를 실행하지 않아도 된다)
 * - 처음 한 번 브라우저 설치: `npm run e2e:install`
 *
 * @example
 * npm run e2e                     // 전체 실행
 * npm run e2e -- e2e/auth.e2e.ts  // 파일 하나
 * npm run e2e:ui                  // 화면을 보며 실행 (단계별 확인)
 */
import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;

export default defineConfig({
  testDir: './e2e',
  // Vitest 테스트(*.test.ts)와 섞이지 않도록 이름을 나눈다
  testMatch: '**/*.e2e.ts',
  fullyParallel: true,
  // test.only 가 남아 있으면 실패 (실수로 일부만 도는 것 방지)
  forbidOnly: true,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'ko-KR',
    // 실패한 테스트만 기록을 남긴다 (npx playwright show-report 로 확인)
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      // 모바일 화면 (세로)
      name: 'mobile',
      use: {
        ...devices['Pixel 7'],
        // 설치된 Chromium 대신 다른 브라우저 파일을 쓸 때만 지정한다 (보통은 비워 둔다)
        launchOptions: { executablePath: process.env.E2E_BROWSER_PATH || undefined },
      },
    },
  ],
  webServer: {
    command: `npm run dev -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
