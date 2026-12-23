/**
 * 회원가입 ③ 학력·직업: 학력과 학교(선택), 직업, 소득
 */
import { useTranslation } from 'react-i18next';
import { ServerCodeSelectField, TextField } from './fields';
import { Section } from './Section';

export function CareerStep() {
  const { t } = useTranslation('auth');

  return (
    <div className="flex flex-col gap-8">
      <Section title={t('signup.section.education')}>
        <ServerCodeSelectField name="educationLevel" enumName="educationLevel" required />
        <TextField name="university" maxLength={100} />
        <TextField name="major" maxLength={100} />
        <TextField name="highSchool" maxLength={100} />
        <TextField name="middleSchool" maxLength={100} />
        <TextField name="elementarySchool" maxLength={100} />
      </Section>

      <Section title={t('signup.section.job')}>
        <ServerCodeSelectField name="jobCategory" enumName="jobCategory" required />
        <TextField name="jobDetail" autoComplete="organization-title" maxLength={100} required />
        <ServerCodeSelectField name="incomeRange" enumName="incomeRange" required />
      </Section>
    </div>
  );
}
