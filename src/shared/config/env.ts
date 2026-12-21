/**
 * 환경 변수 모음 (Spring의 `@ConfigurationProperties` 같은 역할)
 *
 * - `import.meta.env` 를 코드 곳곳에서 직접 읽지 말고 이 객체만 사용한다.
 * - 앱이 시작할 때 zod 로 값을 검사해, 잘못된 값이면 바로 알 수 있게 한다.
 *
 * @example
 * import { env } from '@/shared/config/env';
 * axios.create({ baseURL: env.apiBaseUrl });
 */
import { z } from 'zod';
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from '@/shared/i18n/languages';

const envSchema = z.object({
  VITE_APP_NAME: z.string().default('Nova Web'),
  VITE_API_BASE_URL: z.string().default(''),
  VITE_NOVA_SECRET: z.string().default(''),
  VITE_API_TIMEOUT: z.coerce.number().int().positive().default(15_000),
  VITE_DEFAULT_LANGUAGE: z.enum(SUPPORTED_LANGUAGES).default(DEFAULT_LANGUAGE),
});

const parsed = envSchema.parse(import.meta.env);

/** 앱 전체에서 쓰는 설정 값 (읽기 전용) */
export const env = Object.freeze({
  appName: parsed.VITE_APP_NAME,
  apiBaseUrl: parsed.VITE_API_BASE_URL,
  novaSecret: parsed.VITE_NOVA_SECRET,
  apiTimeout: parsed.VITE_API_TIMEOUT,
  defaultLanguage: parsed.VITE_DEFAULT_LANGUAGE,
  appVersion: typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '0.0.0',
  /** 개발 서버(npm run dev)인지 */
  isDev: import.meta.env.DEV,
  /** 운영 빌드인지 */
  isProd: import.meta.env.PROD,
  /** 현재 모드 (development | production | test) */
  mode: import.meta.env.MODE,
});

export type Env = typeof env;
