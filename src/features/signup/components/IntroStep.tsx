/**
 * 회원가입 ⑤ 관심사·자기소개
 *
 * - 관심사: 1~5개 고른다 (5개를 고르면 나머지는 고를 수 없다)
 * - 자기소개: 1~3개 (제목 100자, 내용 1000자)
 */
import { useFieldArray, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useEnumCodes } from '@/shared/hooks/useEnumCodes';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { Textarea } from '@/shared/ui/Textarea';
import { cn } from '@/shared/utils/cn';
import { HOBBY_RANGE, INTRODUCTION_LIMIT, type SignupFormValues } from '../model/schema';
import { Section } from './Section';

export function IntroStep() {
  const { t } = useTranslation('auth');

  return (
    <div className="flex flex-col gap-8">
      <Section title={t('signup.section.hobby')}>
        <HobbyPicker />
      </Section>

      <Section title={t('signup.section.introduction')}>
        <IntroductionList />
      </Section>
    </div>
  );
}

/** 관심사를 눌러서 고르는 버튼 목록 (체크박스 역할) */
function HobbyPicker() {
  const { t } = useTranslation('auth');
  const { options } = useEnumCodes('hobby');
  const {
    watch,
    setValue,
    formState: { errors, isSubmitted },
  } = useFormContext<SignupFormValues>();
  const selected = watch('hobbies');
  const full = selected.length >= HOBBY_RANGE.max;
  const error = errors.hobbies?.message;

  const toggle = (code: string) => {
    const next = selected.includes(code)
      ? selected.filter((item) => item !== code)
      : [...selected, code];
    setValue('hobbies', next, { shouldDirty: true, shouldValidate: isSubmitted || !!error });
  };

  return (
    <div className="flex flex-col gap-2">
      <p id="hobbies-hint" className="text-sm text-muted-foreground">
        {t('signup.hint.hobbies', { count: selected.length, max: HOBBY_RANGE.max })}
      </p>
      <fieldset aria-describedby="hobbies-hint" className="flex flex-wrap gap-2">
        <legend className="sr-only">{t('signup.field.hobbies')}</legend>
        {options.map(({ value, label }) => {
          const checked = selected.includes(value);
          return (
            <label
              key={value}
              className={cn(
                'cursor-pointer rounded-full border px-3 py-1.5 text-sm',
                'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/40',
                checked
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-input bg-card text-foreground',
                !checked && full && 'cursor-not-allowed opacity-40',
              )}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={checked}
                disabled={!checked && full}
                onChange={() => toggle(value)}
              />
              {label}
            </label>
          );
        })}
      </fieldset>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {t(error)}
        </p>
      )}
    </div>
  );
}

/** 자기소개 목록 (추가·삭제) */
function IntroductionList() {
  const { t } = useTranslation('auth');
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<SignupFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: 'introductions' });

  return (
    <div className="flex flex-col gap-4">
      {fields.map((field, index) => {
        const itemErrors = errors.introductions?.[index];
        const number = index + 1;
        return (
          <div key={field.id} className="flex flex-col gap-3 rounded-lg border border-border p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">
                {t('signup.introduction.item', { number })}
              </span>
              {fields.length > INTRODUCTION_LIMIT.min && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={t('signup.introduction.remove', { number })}
                  onClick={() => remove(index)}
                >
                  {t('signup.introduction.removeShort')}
                </Button>
              )}
            </div>
            <FormField
              label={t('signup.field.introductionTitle')}
              htmlFor={`introductions.${index}.title`}
              error={itemErrors?.title?.message}
              required
            >
              <Input
                id={`introductions.${index}.title`}
                maxLength={INTRODUCTION_LIMIT.title}
                placeholder={t('signup.placeholder.introductionTitle')}
                invalid={!!itemErrors?.title}
                {...register(`introductions.${index}.title`)}
              />
            </FormField>
            <FormField
              label={t('signup.field.introductionContent')}
              htmlFor={`introductions.${index}.content`}
              error={itemErrors?.content?.message}
              required
            >
              <Textarea
                id={`introductions.${index}.content`}
                rows={4}
                maxLength={INTRODUCTION_LIMIT.content}
                invalid={!!itemErrors?.content}
                {...register(`introductions.${index}.content`)}
              />
            </FormField>
          </div>
        );
      })}
      {fields.length < INTRODUCTION_LIMIT.max && (
        <Button
          type="button"
          variant="outline"
          onClick={() => append({ title: '', content: '' }, { shouldFocus: true })}
        >
          {t('signup.introduction.add', { count: fields.length, max: INTRODUCTION_LIMIT.max })}
        </Button>
      )}
    </div>
  );
}
