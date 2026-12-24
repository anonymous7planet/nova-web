/**
 * 다국어(i18n) 설정 — i18next + react-i18next
 *
 * 비유: Spring 의 `MessageSource` + `messages_ko.properties` 와 같다.
 * - 번역 파일: `src/shared/i18n/locales/{언어}/{네임스페이스}.json`
 * - 네임스페이스: 파일 하나 = 기능 하나 (common, auth …). 새 기능은 4개 언어에 JSON 파일을 추가하고 아래 `NAMESPACES` 에 등록한다.
 * - 기준 언어(`BUNDLED_LANGUAGE`, ko) 번역은 앱에 포함하고, 다른 언어는 **그 언어를 쓸 때만** 받는다 (첫 화면을 가볍게).
 *   앱은 `i18nReady` 를 기다린 뒤 그린다 (`src/main.tsx`). 대부분의 사용자 언어로 기준 언어를 바꾸려면 아래 두 곳만 고친다.
 * - 언어 결정 순서: ① 사용자가 고른 언어(localStorage) → ② 브라우저 언어 → ③ 기본 언어
 *   (③ 은 환경 변수 `VITE_DEFAULT_LANGUAGE`, 없으면 ko. Docker 는 실행할 때 바꿀 수 있다)
 * - 고른 언어는 API 요청의 `Accept-Language` 헤더로도 보내 서버 오류 문구도 같은 언어로 받는다.
 *
 * @example
 * // 컴포넌트
 * const { t } = useTranslation();          // common 네임스페이스
 * t('button.save')                         // '저장'
 * const { t } = useTranslation('auth');
 * t('login.title')                         // '로그인'
 * // 변수 넣기: "greeting": "{{name}}님 환영합니다"
 * t('greeting', { name: '홍길동' })
 */
import i18n, { type BackendModule, type InitOptions } from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { env } from '@/shared/config/env';
import { setDateLocale } from '@/shared/utils/date';
import { STORAGE_PREFIX } from '@/shared/utils/storage';
import { SUPPORTED_LANGUAGES, toSupportedLanguage, type Language } from './languages';

/** 네임스페이스 목록 (번역 파일 이름). 새 기능의 번역 파일을 만들면 여기에 추가한다 */
export const NAMESPACES = ['common', 'auth'] as const;

/**
 * 앱에 포함하는 기준 언어. 사용자 대부분이 쓰는 언어로 둔다 (그 사용자는 번역 파일을 따로 받지 않아 첫 화면이 빠르다).
 * 바꾸면 아래 `bundledFiles` 의 경로와 `localeFiles` 의 제외 경로(`!./locales/ko/…`)도 같이 바꾼다.
 */
export const BUNDLED_LANGUAGE: Language = 'ko';

/** 기준 언어 번역 파일 (앱에 포함) */
const bundledFiles = import.meta.glob<Record<string, unknown>>('./locales/ko/*.json', {
  eager: true,
  import: 'default',
});

/** 나머지 언어 번역 파일: 빌드할 때 언어·네임스페이스마다 작은 파일로 나뉘고, 필요할 때만 받는다 */
const localeFiles = import.meta.glob<{ default: Record<string, unknown> }>([
  './locales/*/*.json',
  '!./locales/ko/*.json',
]);

/** 기준 언어 번역: { ko: { common: {...}, auth: {...} } } */
const bundledResources = {
  [BUNDLED_LANGUAGE]: Object.fromEntries(
    Object.entries(bundledFiles).map(([path, file]) => [
      path.replace(/^.*\/(\w+)\.json$/, '$1'),
      file,
    ]),
  ),
};

/**
 * 번역 파일을 필요할 때 받아 오는 i18next 백엔드 (i18next 표준 backend 플러그인 형식)
 *
 * @example
 * i18next.use(localeBackend).init(createI18nOptions('en')); // en 파일을 받는다 (ko 는 이미 포함)
 */
export const localeBackend: BackendModule = {
  type: 'backend',
  init: () => {},
  read(language, namespace, callback) {
    const load = localeFiles[`./locales/${language}/${namespace}.json`];
    if (!load) {
      callback(new Error(`번역 파일이 없습니다: ${language}/${namespace}`), false);
      return;
    }
    load().then(
      (file) => callback(null, file.default),
      (error: unknown) => callback(error as Error, false),
    );
  },
};

/** 사용자가 고른 언어를 저장하는 localStorage 키 */
export const LANGUAGE_STORAGE_KEY = `${STORAGE_PREFIX}language`;

/**
 * i18next 설정을 만든다.
 *
 * @param defaultLanguage 저장된 언어·브라우저 언어가 모두 지원 언어가 아닐 때 쓸 언어
 *
 * @example
 * createI18nOptions('en').fallbackLng; // 'en'
 */
export function createI18nOptions(defaultLanguage: Language): InitOptions {
  return {
    // 기준 언어는 포함된 번역을 쓰고, 없는 언어만 localeBackend 로 받는다.
    // i18next 가 받은 언어를 이 객체에 더해 넣으므로 인스턴스마다 복사본을 준다
    resources: structuredClone(bundledResources),
    partialBundledLanguages: true,
    supportedLngs: SUPPORTED_LANGUAGES,
    fallbackLng: defaultLanguage,
    // 'en-US' 처럼 지역이 붙은 값도 'en' 으로 맞춘다
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    ns: [...NAMESPACES],
    defaultNS: 'common',
    interpolation: { escapeValue: false }, // React 가 이미 XSS 를 막아 준다
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      caches: ['localStorage'],
    },
    returnNull: false,
  };
}

i18n.on('languageChanged', (lng) => {
  const language = toSupportedLanguage(lng, env.defaultLanguage);
  setDateLocale(language);
  if (typeof document !== 'undefined') document.documentElement.lang = language;
});

/** 번역 준비 완료 (기준 언어면 바로, 다른 언어면 그 번역 파일을 받으면 끝난다). 앱은 이것을 기다린 뒤 그린다 */
export const i18nReady = i18n
  .use(localeBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init(createI18nOptions(env.defaultLanguage));

/** 현재 언어 코드 (ko | en | ja | zh) */
export function getCurrentLanguage(): Language {
  return toSupportedLanguage(i18n.resolvedLanguage ?? i18n.language, env.defaultLanguage);
}

/** 언어를 바꾼다 (그 언어 번역 파일을 처음이면 받아 온다). 고른 값은 localStorage 에 저장되어 다음 방문에도 유지된다 */
export async function changeLanguage(language: Language): Promise<void> {
  await i18n.changeLanguage(language);
}

export default i18n;
