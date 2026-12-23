/**
 * 회원가입 ③ 약관 동의 단계
 *
 * "전체 동의" 를 누르면 4개 항목이 한꺼번에 바뀌고, 4개가 모두 체크되면 "전체 동의" 도 체크된다.
 * 필수 3개(이용약관·개인정보·위치기반)는 체크해야 가입할 수 있다. 마케팅은 선택이다.
 */
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Checkbox } from '@/shared/ui/Checkbox';
import type { SignupFormValues } from '../model/schema';

const AGREEMENTS = [
  { name: 'isTermsAgreed', labelKey: 'signup.agreement.terms', required: true },
  { name: 'isPrivacyAgreed', labelKey: 'signup.agreement.privacy', required: true },
  { name: 'isLocationAgreed', labelKey: 'signup.agreement.location', required: false },
  { name: 'isMarketingAgreed', labelKey: 'signup.agreement.marketing', required: false },
] as const;

export function AgreementStep() {
  const { t } = useTranslation('auth');
  const {
    register,
    setValue,
    watch,
    formState: { errors, isSubmitted },
  } = useFormContext<SignupFormValues>();
  const allChecked = AGREEMENTS.every(({ name }) => watch(name));
  // 첫 번째로 비어 있는 필수 항목의 오류 하나만 보여 준다 (같은 문구 반복 방지)
  const errorMessage = AGREEMENTS.map(({ name }) => errors[name]?.message).find(Boolean);

  const toggleAll = (checked: boolean) => {
    AGREEMENTS.forEach(({ name }) => setValue(name, checked, { shouldValidate: isSubmitted }));
  };

  return (
    <div className="flex flex-col gap-2">
      <Checkbox
        label={<strong>{t('signup.agreement.all')}</strong>}
        checked={allChecked}
        onChange={(e) => toggleAll(e.target.checked)}
        className="border-b border-border pb-2"
      />
      {AGREEMENTS.map(({ name, labelKey, required }) => (
        <Checkbox
          key={name}
          label={
            <>
              {t(labelKey)}{' '}
              <span className={required ? 'text-primary' : 'text-muted-foreground'}>
                {t(required ? 'signup.agreement.required' : 'signup.agreement.optional')}
              </span>
            </>
          }
          invalid={!!errors[name]}
          {...register(name)}
        />
      ))}
      {errorMessage && (
        <p role="alert" className="text-sm text-danger">
          {t(errorMessage)}
        </p>
      )}
    </div>
  );
}
