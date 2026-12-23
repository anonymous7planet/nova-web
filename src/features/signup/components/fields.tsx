/**
 * 회원가입 폼 전용 입력칸 묶음 (라벨 + 입력칸 + 오류 문구)
 *
 * 입력칸이 30개 가까이 되어 같은 코드를 반복하지 않도록 만든 작은 도우미다.
 * `FormProvider` 안에서 쓰며, `name` 만 주면 라벨·오류·register 를 알아서 연결한다.
 * (라벨은 `auth:signup.field.{name}` 번역 키)
 *
 * @example
 * <TextField name="email" type="email" autoComplete="email" required />
 * <SelectField name="city" options={KoreaCityCode.options(t)} required />
 * <RadioField name="gender" options={GenderCode.options(t)} required />
 */
import type { InputHTMLAttributes } from 'react';
import { useFormContext, type RegisterOptions } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { PasswordInput } from '@/shared/ui/PasswordInput';
import { RadioGroup } from '@/shared/ui/RadioGroup';
import { useEnumCodes } from '@/shared/hooks/useEnumCodes';
import { Select, type SelectOption } from '@/shared/ui/Select';
import type { SignupField, SignupFormValues } from '../model/schema';

interface BaseFieldProps<N extends SignupField> {
  name: N;
  required?: boolean;
  /** 입력칸 아래 안내 문구 (번역된 글자) */
  hint?: string;
  /** react-hook-form register 옵션 (예: onChange) */
  registerOptions?: RegisterOptions<SignupFormValues, N>;
}

/** 오류 문구와 라벨을 꺼낸다 */
function useFieldMeta(name: SignupField) {
  const { t } = useTranslation('auth');
  const {
    formState: { errors },
  } = useFormContext<SignupFormValues>();
  return { label: t(`signup.field.${name}`), error: errors[name]?.message };
}

function Hint({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="text-sm text-muted-foreground">
      {children}
    </p>
  );
}

export function TextField<N extends SignupField>({
  name,
  required,
  hint,
  registerOptions,
  ...inputProps
}: BaseFieldProps<N> & Omit<InputHTMLAttributes<HTMLInputElement>, 'name'>) {
  const { register } = useFormContext<SignupFormValues>();
  const { label, error } = useFieldMeta(name);
  const { type, ...restProps } = inputProps;
  const controlProps = {
    id: name,
    invalid: !!error,
    'aria-describedby': hint ? `${name}-hint` : undefined,
    ...restProps,
    ...register(name, registerOptions),
  };

  return (
    <FormField label={label} htmlFor={name} error={error} required={required}>
      {/* 비밀번호 칸은 보기/숨기기 버튼이 있는 공통 PasswordInput 을 쓴다 */}
      {type === 'password' ? (
        <PasswordInput {...controlProps} />
      ) : (
        <Input type={type} {...controlProps} />
      )}
      <Hint id={`${name}-hint`}>{hint}</Hint>
    </FormField>
  );
}

export function SelectField<N extends SignupField>({
  name,
  required,
  hint,
  registerOptions,
  options,
}: BaseFieldProps<N> & { options: readonly SelectOption[] }) {
  const { t } = useTranslation();
  const { register } = useFormContext<SignupFormValues>();
  const { label, error } = useFieldMeta(name);

  return (
    <FormField label={label} htmlFor={name} error={error} required={required}>
      <Select
        id={name}
        invalid={!!error}
        placeholder={t('select.placeholder')}
        options={options}
        {...register(name, registerOptions)}
      />
      <Hint id={`${name}-hint`}>{hint}</Hint>
    </FormField>
  );
}

export function RadioField<N extends SignupField>({
  name,
  required,
  registerOptions,
  options,
}: BaseFieldProps<N> & { options: readonly SelectOption[] }) {
  const { register } = useFormContext<SignupFormValues>();
  const { label, error } = useFieldMeta(name);

  return (
    // 라벨을 라디오가 아닌 묶음에 연결한다 (라벨을 눌러 첫 항목이 선택되지 않게)
    <FormField label={label} htmlFor={`${name}-group`} error={error} required={required}>
      <RadioGroup
        id={`${name}-group`}
        label={label}
        options={options}
        invalid={!!error}
        {...register(name, registerOptions)}
      />
    </FormField>
  );
}

/**
 * 서버 코드 목록(GET /api/system/v1/codes/enums/{이름})으로 채우는 선택 칸.
 * 목록을 받는 동안에는 선택할 수 없다.
 *
 * @example
 * <ServerCodeSelectField name="bodyType" enumName="bodyType" required />
 */
export function ServerCodeSelectField<N extends SignupField>({
  enumName,
  ...props
}: BaseFieldProps<N> & { enumName: string }) {
  const { options } = useEnumCodes(enumName);
  return <SelectField {...props} options={options} />;
}
