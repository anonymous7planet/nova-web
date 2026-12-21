import i18next from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import i18n, {
  changeLanguage,
  createI18nOptions,
  getCurrentLanguage,
  LANGUAGE_STORAGE_KEY,
  resources,
} from '.';
import { toSupportedLanguage, type Language } from './languages';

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
      await instance.use(LanguageDetector).init(createI18nOptions(defaultLanguage));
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
      expect(instance.t('button.save')).toBe(resources.en.common.button.save);
    });

    it('브라우저 언어를 지원하면 기본 언어보다 브라우저 언어가 우선한다', async () => {
      const instance = await detect(['ja-JP'], 'en');

      expect(instance.resolvedLanguage).toBe('ja');
    });
  });

  // 번역 누락 방지: 모든 언어가 한국어와 같은 키를 가져야 한다
  describe.each(['en', 'ja', 'zh'] as const)('%s 번역 파일', (language) => {
    it.each(Object.keys(resources.ko))('%s 네임스페이스 키가 한국어와 같다', (ns) => {
      const ko = resources.ko[ns as keyof typeof resources.ko];
      const other = resources[language][ns as keyof typeof resources.ko];
      expect(keyPaths(other).toSorted()).toEqual(keyPaths(ko).toSorted());
    });
  });
});
