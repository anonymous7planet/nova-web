/**
 * 회원가입 단계 안의 묶음 (제목이 있는 fieldset)
 *
 * @example
 * <Section title={t('signup.section.basic')}>...</Section>
 */
import type { ReactNode } from 'react';

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-1 text-base font-semibold text-foreground">{title}</legend>
      {children}
    </fieldset>
  );
}
