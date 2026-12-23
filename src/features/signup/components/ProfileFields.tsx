/**
 * 프로필 수정 화면의 입력칸 묶음. 회원가입 ②~⑤ 단계와 같은 칸·규칙을 한 화면에 모은다.
 *
 * 생년월일·성별·계정 정보(이메일·이름·휴대폰)는 바꿀 수 없어서 넣지 않는다.
 * `FormProvider` 안에서 `profileSchema` 폼과 함께 쓴다.
 *
 * @example
 * <FormProvider {...form}>
 *   <form onSubmit={...}><ProfileFields /></form>
 * </FormProvider>
 */
import { useTranslation } from 'react-i18next';
import { AddressFields } from './AddressFields';
import { BasicStep } from './BasicStep';
import { CareerStep } from './CareerStep';
import { IntroStep } from './IntroStep';
import { LifeStep } from './LifeStep';
import { Section } from './Section';

export function ProfileFields() {
  const { t } = useTranslation('auth');

  return (
    <div className="flex flex-col gap-8">
      <Section title={t('signup.section.address')}>
        <AddressFields />
      </Section>
      <BasicStep editable />
      <CareerStep />
      <LifeStep />
      <IntroStep />
    </div>
  );
}
