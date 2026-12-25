/**
 * 앱 아이콘 PNG 만들기 (PWA·iPhone 홈 화면)
 *
 * `public/favicon.svg`(로고) 하나로 아래 4개 아이콘과 링크 미리보기 그림(`og-image.png`)을 만든다. 로고를 바꾼 뒤 한 번 실행하면 된다.
 *
 * | 파일                              | 용도                                   |
 * | --------------------------------- | -------------------------------------- |
 * | `public/pwa-192x192.png`          | 앱 아이콘 (작은 것)                    |
 * | `public/pwa-512x512.png`          | 앱 아이콘 (큰 것, 시작 화면)           |
 * | `public/maskable-icon-512x512.png`| Android 원형·물방울 모양 아이콘 (여백 포함) |
 * | `public/apple-touch-icon-180x180.png` | iPhone 홈 화면                     |
 *
 * 브라우저(Playwright 의 Chromium)로 SVG 를 그려 PNG 로 저장한다. 추가 설치는 필요 없다.
 *
 * 로고 규칙: SVG 의 **첫 번째 `<rect>` 가 바탕**(둥근 사각형)이고, 나머지가 그림이다.
 * 가장자리까지 채워야 하는 아이콘(Android·iPhone)은 바탕의 둥근 모서리를 없애고,
 * Android 용은 그림만 작게 줄여 잘려도 보이게 한다.
 * 브라우저가 다른 곳에 있으면 E2E 와 같은 `E2E_BROWSER_PATH` 로 알려 준다.
 *
 * @example
 * npm run icons
 */
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { loadEnv } from 'vite';
import { shapeSvg } from './iconShape.mjs';

const PUBLIC_DIR = fileURLToPath(new URL('../public/', import.meta.url));
/**
 * [파일 이름, 크기(px), 모양]
 * - `logo`: 로고 그대로 (투명 바탕)
 * - `fullBleed`: 바탕을 가장자리까지 채움 (iPhone 이 직접 모서리를 둥글게 자른다)
 * - `maskable`: 가장자리까지 채우고 그림은 70% 로 줄임 (Android 가 원·물방울 모양으로 잘라 낸다, 안전 영역 80%)
 */
const ICONS = [
  ['pwa-192x192.png', 192, 'logo'],
  ['pwa-512x512.png', 512, 'logo'],
  ['maskable-icon-512x512.png', 512, 'maskable'],
  ['apple-touch-icon-180x180.png', 180, 'fullBleed'],
];
const svg = await readFile(new URL('favicon.svg', `file://${PUBLIC_DIR}`), 'utf8');
const browser = await chromium.launch(
  process.env.E2E_BROWSER_PATH ? { executablePath: process.env.E2E_BROWSER_PATH } : {},
);

try {
  for (const [name, size, shape] of ICONS) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    const src = `data:image/svg+xml;base64,${Buffer.from(shapeSvg(svg, shape)).toString('base64')}`;
    await page.setContent(
      `<body style="margin:0"><img src="${src}" width="${size}" height="${size}" style="display:block"></body>`,
    );
    await page.locator('img').evaluate((img) => img.decode());
    await page.screenshot({ path: `${PUBLIC_DIR}${name}`, omitBackground: shape === 'logo' });
    await page.close();
    process.stdout.write(`✔ public/${name} (${size}x${size})\n`);
  }

  // 링크 미리보기 그림 (카카오톡 등): 브랜드 색 바탕에 로고와 앱 이름
  const env = loadEnv('production', fileURLToPath(new URL('..', import.meta.url)), 'VITE_');
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const logo = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
  await page.setContent(
    `<body style="margin:0;height:630px;display:flex;align-items:center;justify-content:center;gap:48px;background:${env.VITE_THEME_COLOR || '#6d5bd0'};color:#fff;font:700 150px system-ui,sans-serif"><img src="${logo}" width="240" height="240" style="border:8px solid #fff;border-radius:60px"><span>${env.VITE_APP_NAME || 'Nova'}</span></body>`,
  );
  await page.locator('img').evaluate((img) => img.decode());
  await page.screenshot({ path: `${PUBLIC_DIR}og-image.png` });
  await page.close();
  process.stdout.write('✔ public/og-image.png (1200x630)\n');
} finally {
  await browser.close();
}
