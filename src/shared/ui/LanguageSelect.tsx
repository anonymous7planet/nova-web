/**
 * 언어 선택 셀렉트 박스. 고르면 화면 문구·날짜·API 오류 문구 언어가 함께 바뀐다.
 */
import { useTranslation } from 'react-i18next';
import { changeLanguage, getCurrentLanguage } from '@/shared/i18n';
import { LANGUAGE_LABELS, SUPPORTED_LANGUAGES, toSupportedLanguage } from '@/shared/i18n/languages';
import { cn } from '@/shared/utils/cn';

export function LanguageSelect({ className }: { className?: string }) {
  const { t } = useTranslation();
  // useTranslation 이 언어 변경 시 다시 그려 주므로 현재 값을 바로 읽는다
  const current = getCurrentLanguage();

  return (
    <select
      aria-label={t('language.label')}
      value={current}
      onChange={(e) => void changeLanguage(toSupportedLanguage(e.target.value))}
      className={cn('h-9 rounded-md border border-gray-300 bg-white px-2 text-sm', className)}
    >
      {SUPPORTED_LANGUAGES.map((lng) => (
        <option key={lng} value={lng}>
          {LANGUAGE_LABELS[lng]}
        </option>
      ))}
    </select>
  );
}
