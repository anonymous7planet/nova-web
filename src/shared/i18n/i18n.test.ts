import i18next from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import i18n, {
  changeLanguage,
  createI18nOptions,
  getCurrentLanguage,
  BUNDLED_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  localeBackend,
  NAMESPACES,
} from '.';
import { toSupportedLanguage, type Language } from './languages';

/** 번역 파일을 모두 바로 읽는다 (키 비교용): resources.ko.common = ko/common.json */
const resources: Record<string, Record<string, Record<string, unknown>>> = {};
for (const [path, file] of Object.entries(
  import.meta.glob<Record<string, unknown>>('./locales/*/*.json', {
    eager: true,
    import: 'default',
  }),
)) {
  const [, language, namespace] = /\.\/locales\/(\w+)\/(\w+)\.json$/.exec(path) ?? [];
  if (language && namespace) (resources[language] ??= {})[namespace] = file;
}

/** 객체의 모든 키 경로를 모은다 ('button.save' 형식) */
function keyPaths(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) =>
    typeof value === 'object' && value !== null
      ? keyPaths(value as object, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

describe('i18n', () => {
  it.each([
    ['en-US', 'en'],
    ['ja-JP', 'ja'],
    ['zh-Hans-CN', 'zh'],
    ['zh_TW', 'zh'],
    ['fr-FR', 'ko'],
    [undefined, 'ko'],
  ])('toSupportedLanguage(%s) → %s (게이트웨이 규칙과 같다)', (value, expected) => {
    expect(toSupportedLanguage(value)).toBe(expected);
  });

  it('toSupportedLanguage 에 대신 쓸 언어를 줄 수 있다', () => {
    expect(toSupportedLanguage('fr-FR', 'en')).toBe('en');
    expect(toSupportedLanguage('ja-JP', 'en')).toBe('ja');
  });

  it('언어를 바꾸면 번역·html lang·저장값이 바뀐다', async () => {
    await changeLanguage('ja');
    expect(getCurrentLanguage()).toBe('ja');
    expect(i18n.t('button.save')).toBe('保存');
    expect(document.documentElement.lang).toBe('ja');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('ja');
  });

  it('변수 넣기', () => {
    expect(i18n.t('home.welcome', { name: '홍길동' })).toBe('홍길동님, 환영합니다');
  });

  // 기본 언어(VITE_DEFAULT_LANGUAGE)가 실제 언어 결정에 쓰이는지 새 i18next 인스턴스로 확인한다
  describe('기본 언어 (createI18nOptions)', () => {
    /** 브라우저 언어를 정하고, 저장된 언어 없이 i18next 를 새로 띄워 결정된 언어를 돌려준다 */
    async function detect(browserLanguages: string[], defaultLanguage: Language) {
      localStorage.removeItem(LANGUAGE_STORAGE_KEY);
      vi.spyOn(navigator, 'languages', 'get').mockReturnValue(browserLanguages);
      const instance = i18next.createInstance();
      await instance
        .use(localeBackend)
        .use(LanguageDetector)
        .init(createI18nOptions(defaultLanguage));
      return instance;
    }

    afterEach(() => {
      vi.restoreAllMocks();
      localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    });

    it('설정에 기본 언어가 들어간다', () => {
      expect(createI18nOptions('en').fallbackLng).toBe('en');
    });

    it('브라우저 언어를 지원하지 않으면 기본 언어로 보여 준다', async () => {
      const instance = await detect(['fr-FR', 'de'], 'en');

      expect(instance.resolvedLanguage).toBe('en');
      expect(instance.t('button.save')).toBe('Save');
    });

    it('브라우저 언어를 지원하면 기본 언어보다 브라우저 언어가 우선한다', async () => {
      const instance = await detect(['ja-JP'], 'en');

      expect(instance.resolvedLanguage).toBe('ja');
    });
  });

  // 번역 누락 방지: 모든 언어가 한국어와 같은 키를 가져야 한다
  describe.each(['en', 'ja', 'zh'] as const)('%s 번역 파일', (language) => {
    it.each(NAMESPACES)('%s 네임스페이스 키가 한국어와 같다', (ns) => {
      const ko = resources.ko?.[ns];
      const other = resources[language]?.[ns];
      expect(other).toBeDefined();
      expect(keyPaths(other ?? {}).toSorted()).toEqual(keyPaths(ko ?? {}).toSorted());
    });
  });

  describe('번역 파일 나눠 받기 (localeBackend)', () => {
    it('모든 언어에 NAMESPACES 의 번역 파일이 있다', () => {
      expect(Object.keys(resources).toSorted()).toEqual(['en', 'ja', 'ko', 'zh']);
      for (const language of Object.keys(resources)) {
        expect(Object.keys(resources[language] ?? {}).toSorted()).toEqual(
          [...NAMESPACES].toSorted(),
        );
      }
    });

    it('언어·네임스페이스에 맞는 파일을 읽어 준다', async () => {
      const data = await new Promise((resolve, reject) =>
        localeBackend.read('en', 'common', (error, value) =>
          error ? reject(error) : resolve(value),
        ),
      );
      expect(data).toEqual(resources.en?.common);
    });

    it('기준 언어 번역은 앱에 포함되어 있어 받지 않아도 쓸 수 있다', () => {
      expect(BUNDLED_LANGUAGE).toBe('ko');
      expect(createI18nOptions('en').resources?.ko?.common).toEqual(resources.ko?.common);
      expect(createI18nOptions('en').resources?.en).toBeUndefined();
    });

    it('받을 파일이 없으면(기준 언어·없는 언어) 오류를 돌려준다', async () => {
      const error = await new Promise((resolve) =>
        localeBackend.read('ko', 'common', (e) => resolve(e)),
      );
      expect(error).toBeInstanceOf(Error);
    });
  });
});
