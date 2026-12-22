/**
 * 회원가입 ② 기본 프로필: 닉네임, 생년월일, 성별, 키, 체형, MBTI, 혈액형
 *
 * 프로필 수정(`editable`)에서는 바꿀 수 없는 생년월일·성별을 뺀다.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GenderCode } from '@/features/auth';
import { formatDate } from '@/shared/utils/date';
import { BloodTypeCode, MbtiCode } from '../model/codes';
import { HEIGHT_RANGE } from '../model/schema';
import { RadioField, SelectField, ServerCodeSelectField, TextField } from './fields';
import { Section } from './Section';

export interface BasicStepProps {
  /** 프로필 수정 화면이면 true (생년월일·성별을 숨김) */
  editable?: boolean;
}

export function BasicStep({ editable = false }: BasicStepProps) {
  const { t } = useTranslation('auth');
  // 코드 이름(code.*)은 common 네임스페이스에 있다
  const { t: tCommon } = useTranslation();
  // 생년월일은 오늘까지만 고를 수 있다 (화면을 처음 그릴 때 한 번만 계산)
  const [today] = useState(() => formatDate(new Date(), 'YYYY-MM-DD'));

  return (
    <Section title={t('signup.section.basic')}>
      <TextField
        name="nickname"
        autoComplete="nickname"
        maxLength={10}
        hint={t('signup.hint.nickname')}
        required
      />
      {!editable && (
        <>
          <TextField name="birthDate" type="date" max={today} autoComplete="bday" required />
          <RadioField name="gender" options={GenderCode.options(tCommon)} required />
        </>
      )}
      <TextField
        name="height"
        type="number"
        inputMode="decimal"
        step="0.1"
        min={HEIGHT_RANGE.min}
        max={HEIGHT_RANGE.max}
        required
      />
      <ServerCodeSelectField name="bodyType" enumName="bodyType" required />
      <SelectField name="mbti" options={MbtiCode.options(tCommon)} required />
      <SelectField name="bloodType" options={BloodTypeCode.options(tCommon)} required />
    </Section>
  );
}
