import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { Button } from '@/shared/ui/Button';
import { Checkbox } from '@/shared/ui/Checkbox';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { PasswordInput } from '@/shared/ui/PasswordInput';
import { Select } from '@/shared/ui/Select';
import { Textarea } from '@/shared/ui/Textarea';
import { INQUIRY_CATEGORIES, inquiryApi, type CreatedInquiry } from './api';
import { inquirySchema, type InquiryFormValues } from './schema';

/** 서버 필드 이름 → 폼 필드 이름 */
const mapField = (field: string) => (field === 'privacyAgreedYn' ? 'agreed' : field);

/**
 * 문의 작성 폼. 접수되면 `onCreated` 로 접수 번호를 알려 준다.
 *
 * @example <InquiryForm onCreated={(result) => setCreated(result)} />
 */
export function InquiryForm({ onCreated }: { onCreated: (result: CreatedInquiry) => void }) {
  const { t } = useTranslation('inquiry');
  const { t: tc } = useTranslation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<InquiryFormValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      category: '' as InquiryFormValues['category'],
      name: '',
      email: '',
      title: '',
      content: '',
      password: '',
      agreed: false,
    },
  });
  const { mutate, isPending } = useMutation({
    mutationFn: ({ agreed: _agreed, ...values }: InquiryFormValues) =>
      inquiryApi.create({ ...values, privacyAgreedYn: 'Y' }),
    gcTime: 0, // 입력한 비밀번호를 캐시에 남기지 않는다
    meta: { skipGlobalErrorHandler: true },
    onSuccess: onCreated,
    onError: (error) => {
      if (!applyServerViolations(error, setError, { mapField })) handleApiError(error);
    },
  });
  const message = (key?: string) => (key ? tc(key) : undefined);
  const field = (name: keyof InquiryFormValues) => ({
    id: name,
    invalid: Boolean(errors[name]),
    ...register(name),
  });

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={handleSubmit((values) => mutate(values))}
    >
      <FormField
        label={t('form.category')}
        htmlFor="category"
        error={message(errors.category?.message)}
        required
      >
        <Select
          {...field('category')}
          placeholder={tc('select.placeholder')}
          options={INQUIRY_CATEGORIES.map((value) => ({ value, label: t(`category.${value}`) }))}
        />
      </FormField>
      <FormField
        label={t('form.name')}
        htmlFor="name"
        error={message(errors.name?.message)}
        required
      >
        <Input {...field('name')} autoComplete="name" maxLength={50} />
      </FormField>
      <FormField
        label={t('form.email')}
        htmlFor="email"
        error={message(errors.email?.message)}
        required
      >
        <Input {...field('email')} type="email" autoComplete="email" maxLength={100} />
      </FormField>
      <FormField
        label={t('form.title')}
        htmlFor="title"
        error={message(errors.title?.message)}
        required
      >
        <Input {...field('title')} maxLength={100} />
      </FormField>
      <FormField
        label={t('form.content')}
        htmlFor="content"
        error={message(errors.content?.message)}
        required
      >
        <Textarea {...field('content')} rows={6} maxLength={2000} />
      </FormField>
      <FormField
        label={t('form.password')}
        htmlFor="password"
        error={message(errors.password?.message)}
        required
      >
        <PasswordInput {...field('password')} autoComplete="new-password" maxLength={20} />
      </FormField>

      <div className="rounded-lg bg-muted p-3 text-sm">
        <p className="font-semibold">{t('privacy.title')}</p>
        <ul className="mt-1 list-disc pl-5">
          <li>{t('privacy.items')}</li>
          <li>{t('privacy.purpose')}</li>
          <li>{t('privacy.retention')}</li>
          <li>{t('privacy.refuse')}</li>
        </ul>
      </div>
      <div>
        <Checkbox
          label={t('privacy.agree')}
          invalid={Boolean(errors.agreed)}
          {...register('agreed')}
        />
        {errors.agreed && (
          <p role="alert" className="mt-1 text-sm text-danger">
            {message(errors.agreed.message)}
          </p>
        )}
      </div>

      <p className="text-sm break-keep text-muted-foreground">{t('form.noMail')}</p>
      <Button type="submit" size="lg" disabled={isPending}>
        {t('form.submit')}
      </Button>
    </form>
  );
}
