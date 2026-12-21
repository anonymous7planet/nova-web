/**
 * 회원가입 ② 프로필 단계: 기본 정보, 학력, 직업·종교, 생활 습관
 *
 * 흡연·음주를 "예" 로 고르면 상세 칸이 나타난다. "아니오" 로 바꾸면 상세 칸 값을 지운다.
 */
import { useState, type ReactNode } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { GenderCode } from '@/features/auth';
import { YesNoCode } from '@/shared/api/codes';
import { formatDate } from '@/shared/utils/date';
import {
  BloodTypeCode,
  EducationLevelCode,
  JobCategoryCode,
  MbtiCode,
  ReligionCode,
} from '../model/codes';
import { HEIGHT_RANGE, type SignupFormValues } from '../model/schema';
import { RadioField, SelectField, TextField } from './fields';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-1 text-base font-semibold text-gray-900">{title}</legend>
      {children}
    </fieldset>
  );
}

export function ProfileStep() {
  const { t } = useTranslation('auth');
  // 코드 이름(code.*)은 common 네임스페이스에 있다
  const { t: tCommon } = useTranslation();
  const { watch, setValue } = useFormContext<SignupFormValues>();
  const smoker = watch('isSmoker') === YesNoCode.YES.code;
  const drinker = watch('isDrinker') === YesNoCode.YES.code;
  const yesNoOptions = YesNoCode.options(tCommon);
  // 생년월일은 오늘까지만 고를 수 있다 (화면을 처음 그릴 때 한 번만 계산)
  const [today] = useState(() => formatDate(new Date(), 'YYYY-MM-DD'));

  return (
    <div className="flex flex-col gap-8">
      <Section title={t('signup.section.basic')}>
        <TextField name="birthDate" type="date" max={today} autoComplete="bday" required />
        <RadioField name="gender" options={GenderCode.options(tCommon)} required />
        <TextField
          name="height"
          type="number"
          inputMode="decimal"
          step="0.1"
          min={HEIGHT_RANGE.min}
          max={HEIGHT_RANGE.max}
          required
        />
        <SelectField name="mbti" options={MbtiCode.options(tCommon)} required />
        <SelectField name="bloodType" options={BloodTypeCode.options(tCommon)} required />
      </Section>

      <Section title={t('signup.section.education')}>
        <SelectField name="educationLevel" options={EducationLevelCode.options(tCommon)} required />
        <TextField name="elementarySchool" required />
        <TextField name="middleSchool" required />
        <TextField name="highSchool" required />
        <TextField name="university" />
        <TextField name="major" />
      </Section>

      <Section title={t('signup.section.job')}>
        <SelectField name="jobCategory" options={JobCategoryCode.options(tCommon)} required />
        <TextField name="jobDetail" autoComplete="organization-title" required />
        <SelectField name="religion" options={ReligionCode.options(tCommon)} required />
      </Section>

      <Section title={t('signup.section.lifestyle')}>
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
    </div>
  );
}
