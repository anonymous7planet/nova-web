/**
 * 회원가입 ② 기본 프로필: 닉네임, 생년월일, 성별, 키, 체형, MBTI, 혈액형
 *
 * 프로필 수정(`editable`)에서는 바꿀 수 없는 생년월일·성별을 뺀다.
 * 가입 때는 정원이 찬 성별을 "(마감)"으로 표시하고 고를 수 없게 한다 (가입 가능 여부 API).
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GenderCode } from '@/features/auth';
import { formatDate } from '@/shared/utils/date';
import { useSignupAvailability } from '../hooks/useSignup';
import { isGenderAvailable } from '../model/availability';
import { HEIGHT_RANGE } from '../model/schema';
import { RadioField, ServerCodeSelectField, TextField } from './fields';
import { Section } from './Section';

export interface BasicStepProps {
  /** 프로필 수정 화면이면 true (생년월일·성별을 숨김) */
  editable?: boolean;
}

export function BasicStep({ editable = false }: BasicStepProps) {
  const { t } = useTranslation('auth');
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
          <GenderField />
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
      <ServerCodeSelectField name="mbti" enumName="mbti" required />
      <ServerCodeSelectField name="bloodType" enumName="bloodType" required />
    </Section>
  );
}

/** 성별: 정원이 찬 성별은 "(마감)" 표시하고 고를 수 없다 */
function GenderField() {
  const { t } = useTranslation('auth');
  // 코드 이름(code.*)은 common 네임스페이스에 있다
  const { t: tCommon } = useTranslation();
  const { data: availability } = useSignupAvailability();
  const options = GenderCode.options(tCommon).map((option) =>
    isGenderAvailable(availability, option.value)
      ? option
      : {
          ...option,
          label: t('signup.limit.genderClosed', { label: option.label }),
          disabled: true,
        },
  );
  return <RadioField name="gender" options={options} required />;
}
