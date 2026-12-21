import i18n, { changeLanguage, getCurrentLanguage, LANGUAGE_STORAGE_KEY, resources } from '.';
import { toSupportedLanguage } from './languages';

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

  // 번역 누락 방지: 모든 언어가 한국어와 같은 키를 가져야 한다
  describe.each(['en', 'ja', 'zh'] as const)('%s 번역 파일', (language) => {
    it.each(Object.keys(resources.ko))('%s 네임스페이스 키가 한국어와 같다', (ns) => {
      const ko = resources.ko[ns as keyof typeof resources.ko];
      const other = resources[language][ns as keyof typeof resources.ko];
      expect(keyPaths(other).toSorted()).toEqual(keyPaths(ko).toSorted());
    });
  });
});
