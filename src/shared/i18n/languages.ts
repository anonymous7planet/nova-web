/**
 * 지원 언어 목록
 *
 * nova-api 게이트웨이가 지원하는 언어와 같다 (`Accept-Language` 헤더로 보낸다).
 * - ko: 한국어 (기본)
 * - en: 영어
 * - ja: 일본어
 * - zh: 중국어 간체
 */
export const SUPPORTED_LANGUAGES = ['ko', 'en', 'ja', 'zh'] as const;

/** 지원 언어 코드 타입: 'ko' | 'en' | 'ja' | 'zh' */
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

/** 기본 언어 (지원하지 않는 언어를 고르면 이 언어로 보여 준다) */
export const DEFAULT_LANGUAGE: Language = 'ko';

/** 언어 선택 화면에 보여 줄 이름 (각 나라 말로 적는다) */
export const LANGUAGE_LABELS: Record<Language, string> = {
  ko: '한국어',
  en: 'English',
  ja: '日本語',
  zh: '简体中文',
};

/**
 * 값이 지원 언어 코드인지 확인한다.
 *
 * @example isSupportedLanguage('en') // true
 * @example isSupportedLanguage('fr') // false
 */
export function isSupportedLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

/**
 * 브라우저 언어 값(`en-US`, `zh-Hans-CN` 등)을 지원 언어 코드로 바꾼다.
 * 지원하지 않으면 기본 언어(ko)를 돌려준다. 게이트웨이의 규칙과 같다.
 *
 * @example toSupportedLanguage('en-US')      // 'en'
 * @example toSupportedLanguage('zh-TW')      // 'zh'
 * @example toSupportedLanguage('fr-FR')      // 'ko'
 * @example toSupportedLanguage(undefined)    // 'ko'
 */
export function toSupportedLanguage(value: string | null | undefined): Language {
  const base = value?.trim().toLowerCase().split(/[-_]/)[0];
  return isSupportedLanguage(base) ? base : DEFAULT_LANGUAGE;
}
