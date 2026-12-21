/**
 * 다국어(i18n) 설정 — i18next + react-i18next
 *
 * 비유: Spring 의 `MessageSource` + `messages_ko.properties` 와 같다.
 * - 번역 파일: `src/shared/i18n/locales/{언어}/{네임스페이스}.json`
 * - 네임스페이스: 파일 하나 = 기능 하나 (common, auth …). 새 기능은 JSON 파일을 추가하고 아래 `resources` 에 등록한다.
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
import i18n, { type InitOptions } from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { env } from '@/shared/config/env';
import { setDateLocale } from '@/shared/utils/date';
import { STORAGE_PREFIX } from '@/shared/utils/storage';
import enAuth from './locales/en/auth.json';
import enCommon from './locales/en/common.json';
import jaAuth from './locales/ja/auth.json';
import jaCommon from './locales/ja/common.json';
import koAuth from './locales/ko/auth.json';
import koCommon from './locales/ko/common.json';
import zhAuth from './locales/zh/auth.json';
import zhCommon from './locales/zh/common.json';
import { SUPPORTED_LANGUAGES, toSupportedLanguage, type Language } from './languages';

/** 번역 리소스: 언어 → 네임스페이스 → 문구 */
export const resources = {
  ko: { common: koCommon, auth: koAuth },
  en: { common: enCommon, auth: enAuth },
  ja: { common: jaCommon, auth: jaAuth },
  zh: { common: zhCommon, auth: zhAuth },
} as const;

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
    resources,
    supportedLngs: SUPPORTED_LANGUAGES,
    fallbackLng: defaultLanguage,
    // 'en-US' 처럼 지역이 붙은 값도 'en' 으로 맞춘다
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    ns: ['common', 'auth'],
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

void i18n.use(LanguageDetector).use(initReactI18next).init(createI18nOptions(env.defaultLanguage));

/** 현재 언어 코드 (ko | en | ja | zh) */
export function getCurrentLanguage(): Language {
  return toSupportedLanguage(i18n.resolvedLanguage ?? i18n.language, env.defaultLanguage);
}

/** 언어를 바꾼다. 고른 값은 localStorage 에 저장되어 다음 방문에도 유지된다 */
export async function changeLanguage(language: Language): Promise<void> {
  await i18n.changeLanguage(language);
}

export default i18n;
