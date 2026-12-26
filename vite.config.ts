/**
 * Vite 설정 (개발 서버·빌드·테스트)
 *
 * - `@/` 별칭: `src/` 폴더를 가리킨다. `import { cn } from '@/shared/utils'`
 * - 개발 서버 프록시: 브라우저는 같은 주소(`/api`)로 요청하고, Vite가 게이트웨이(8080)로 넘겨준다.
 *   (Spring의 리버스 프록시처럼 동작해 CORS 문제가 없다)
 * - PWA(설치형 웹앱): 앱 정보(manifest)와 서비스 워커(오프라인·새 버전 감지)를 빌드할 때 만든다.
 *   개발 서버(`npm run dev`)에서는 꺼져 있다. 자세한 내용: README "앱으로 설치(PWA)"
 * - `test`: Vitest(JUnit 같은 테스트 도구) 설정
 */
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { configDefaults } from 'vitest/config';
import pkg from './package.json' with { type: 'json' };

/**
 * 소개 페이지 프리렌더 결과를 HTML 에 넣는다 (`src/prerender.tsx` 참고).
 * - `/` → index.html, `/how` → how.html, `/app` → app.html
 * - `/notices` 같은 다른 주소에는 뼈대만 있는 shell.html 을 준다 (첫 화면이 잠깐 보이지 않게).
 * 먼저 `vite build --ssr src/prerender.tsx` 로 만든 파일이 있어야 한다 (`npm run build` 가 순서대로 한다).
 */
function prerenderHtml(): Plugin {
  let isSsr = false;
  const files: { fileName: string; source: string }[] = [];
  return {
    name: 'nova-prerender',
    apply: 'build',
    configResolved(config) {
      isSsr = Boolean(config.build.ssr);
    },
    async transformIndexHtml(html) {
      if (isSsr) return html;
      const file = new URL('./node_modules/.prerender/prerender.js', import.meta.url);
      const { render, PRERENDER_PAGES } = (await import(file.href)) as {
        render: (path: string) => Promise<string>;
        PRERENDER_PAGES: { path: string }[];
      };
      const marker = /<!--prerender-->[\s\S]*<!--\/prerender-->/;
      // 바꿀 내용에 `$` 가 있어도 그대로 들어가도록 함수로 넘긴다
      const fill = (content: string) => html.replace(marker, () => content);
      // 다른 주소용: 화면 내용 대신 상단 바 뼈대만 있는 HTML
      files.push({ fileName: 'shell.html', source: html });
      for (const { path } of PRERENDER_PAGES) {
        if (path === '/') continue;
        // 링크 미리보기가 첫 화면이 아니라 이 화면을 가리키도록 og:url 을 바꾼다
        const source = fill(await render(path)).replace(
          /(property="og:url" content="[^"]*)\/"/,
          (_, head: string) => `${head}${path}"`,
        );
        files.push({ fileName: `${path.slice(1)}.html`, source });
      }
      return fill(await render('/'));
    },
    generateBundle: {
      order: 'post',
      handler() {
        for (const file of files) this.emitFile({ type: 'asset', ...file });
      },
    },
  };
}

export default defineConfig(({ mode }) => {
  // .env.[mode] 값을 읽는다 (VITE_ 로 시작하는 값만 브라우저 코드에 노출된다)
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      // index.html 의 %APP_ID% 를 package.json name 으로 바꾼다 (theme-init.js 저장 키 앞머리)
      {
        name: 'nova-app-id-html',
        transformIndexHtml: (html) => html.replaceAll('%APP_ID%', pkg.name),
      },
      prerenderHtml(),
      react(),
      tailwindcss(),
      VitePWA({
        // 새 버전이 있으면 바로 바꾸지 않고 사용자에게 묻는다 (app/PwaUpdatePrompt.tsx)
        registerType: 'prompt',
        injectRegister: false,
        includeAssets: ['favicon.svg', 'apple-touch-icon-180x180.png', 'robots.txt'],
        // 홈 화면에 추가했을 때의 앱 정보 (이름·아이콘·색)
        manifest: {
          name: env.VITE_APP_NAME || 'Nova Web',
          short_name: env.VITE_APP_NAME || 'Nova Web',
          description: env.VITE_APP_DESCRIPTION || env.VITE_APP_NAME || 'Nova Web',
          lang: env.VITE_DEFAULT_LANGUAGE || 'ko',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          theme_color: env.VITE_THEME_COLOR || '#6d5bd0', // .env VITE_THEME_COLOR (src/index.css --color-primary 와 맞춘다)
          background_color: '#f9fafb',
          icons: [
            { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
            {
              src: 'maskable-icon-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
          // env.js 는 실행할 때 바뀌는 값이라 미리 저장하지 않는다 (아래 runtimeCaching 으로 네트워크 우선)
          // og-image.png 는 링크 미리보기 전용이라 방문자가 저장할 필요가 없다
          globIgnores: ['env.js', 'og-image.png'],
          navigateFallback: '/shell.html',
          // API·헬스 체크는 화면(index.html)으로 바꾸지 않는다
          navigateFallbackDenylist: [/^\/api\//, /^\/healthz/],
          runtimeCaching: [
            {
              urlPattern: ({ url }) => url.pathname === '/env.js',
              handler: 'NetworkFirst',
              options: { cacheName: 'runtime-env' },
            },
          ],
        },
        devOptions: { enabled: false },
      }),
    ],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    define: {
      // 앱 버전: X-App-Version 헤더에 쓴다 (package.json의 version)
      __APP_VERSION__: JSON.stringify(pkg.version),
      // 앱 ID: 저장소 키 앞머리(`shop-web:`)에 쓴다 (package.json의 name). 같은 주소에서 여러 앱을 띄워도 값이 섞이지 않는다
      __APP_ID__: JSON.stringify(pkg.name),
    },
    server: {
      port: Number(env.VITE_DEV_PORT ?? 3000),
      proxy: {
        '/api': {
          target: env.VITE_DEV_PROXY_TARGET ?? 'http://localhost:8080',
          changeOrigin: true,
        },
      },
    },
    build: {
      rolldownOptions: {
        output: {
          // 외부 라이브러리를 묶음별로 나눈다. 앱 코드만 바뀌면 라이브러리 파일은 브라우저 캐시를 그대로 쓴다
          codeSplitting: {
            groups: [
              {
                name: 'react',
                test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                priority: 30,
              },
              { name: 'router', test: /node_modules[\\/]react-router/, priority: 20 },
              { name: 'query', test: /node_modules[\\/]@tanstack/, priority: 20 },
              {
                name: 'i18n',
                test: /node_modules[\\/](i18next|react-i18next|dayjs)/,
                priority: 20,
              },
              {
                name: 'form',
                test: /node_modules[\\/](zod|react-hook-form|@hookform)/,
                priority: 20,
              },
              { name: 'vendor', test: /node_modules/, priority: 10 },
            ],
          },
        },
      },
    },
    test: {
      environment: 'jsdom',
      // 가짜 API(MSW) 주소와 같은 출처로 맞춘다 (다르면 CORS 로 막힌다)
      environmentOptions: { jsdom: { url: 'http://localhost' } },
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
      css: false,
      exclude: [...configDefaults.exclude],
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/test/**', 'src/**/*.test.{ts,tsx}', 'src/main.tsx', 'src/**/index.ts'],
      },
    },
  };
});
