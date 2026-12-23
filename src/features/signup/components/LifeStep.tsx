/**
 * 회원가입 ④ 생활·가족: 종교, 흡연, 음주, 결혼 여부, 자녀, 결혼 계획, 형제 관계
 *
 * 흡연·음주를 "아니오" 로 바꾸면 상세 칸 값을 비운다 (서버에 보내지 않음).
 */
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { YesNoCode } from '@/shared/api/codes';
import { ReligionCode } from '../model/codes';
import type { SignupFormValues } from '../model/schema';
import { RadioField, SelectField, ServerCodeSelectField, TextField } from './fields';
import { Section } from './Section';

export function LifeStep() {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();
  const { watch, setValue } = useFormContext<SignupFormValues>();
  const smoker = watch('isSmoker') === YesNoCode.YES.code;
  const drinker = watch('isDrinker') === YesNoCode.YES.code;
  const yesNoOptions = YesNoCode.options(tCommon);

  return (
    <div className="flex flex-col gap-8">
      <Section title={t('signup.section.lifestyle')}>
        <SelectField name="religion" options={ReligionCode.options(tCommon)} required />
        <RadioField
          name="isSmoker"
          options={yesNoOptions}
          required
          registerOptions={{
            onChange: (e: { target: { value: string } }) => {
              if (e.target.value !== YesNoCode.YES.code) {
                setValue('smokingAmount', '');
                setValue('smokeType', '');
              }
            },
          }}
        />
        {smoker && (
          <>
            <TextField name="smokingAmount" type="number" inputMode="numeric" min={0} />
            <TextField name="smokeType" placeholder={t('signup.placeholder.smokeType')} />
          </>
        )}
        <RadioField
          name="isDrinker"
          options={yesNoOptions}
          required
          registerOptions={{
            onChange: (e: { target: { value: string } }) => {
              if (e.target.value !== YesNoCode.YES.code) {
                setValue('drinkingAmount', '');
                setValue('drinkingType', '');
              }
            },
          }}
        />
        {drinker && (
          <>
            <TextField name="drinkingAmount" type="number" inputMode="decimal" step="0.5" min={0} />
            <TextField name="drinkingType" placeholder={t('signup.placeholder.drinkingType')} />
          </>
        )}
      </Section>

      <Section title={t('signup.section.family')}>
        <ServerCodeSelectField name="maritalStatus" enumName="maritalStatus" required />
        <RadioField name="hasChildren" options={yesNoOptions} required />
        <ServerCodeSelectField name="marriagePlan" enumName="marriagePlan" required />
        <ServerCodeSelectField name="siblingOrder" enumName="siblingOrder" required />
      </Section>
    </div>
  );
}
