/**
 * 이메일(아이디) 찾기 폼: 이름 + 휴대폰 번호
 *
 * 찾으면 `onFound` 로 가려진 이메일(예: ho*****@nova.com)을 넘긴다.
 * 서버 입력 오류(violations)는 칸에 표시하고, 그 밖의 오류(일치하는 회원 없음 등)는 공통 처리기로 보낸다.
 *
 * @example
 * <FindEmailForm onFound={(maskedEmail) => setResult(maskedEmail)} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { useFindEmail } from '../hooks/useRecovery';
import { findEmailSchema, type FindEmailFormValues } from '../model/schema';

export interface FindEmailFormProps {
  onFound: (maskedEmail: string) => void;
}

export function FindEmailForm({ onFound }: FindEmailFormProps) {
  const { t } = useTranslation('auth');
  const findEmail = useFindEmail();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FindEmailFormValues>({
    resolver: zodResolver(findEmailSchema),
    defaultValues: { name: '', phoneNumber: '' },
  });

  const submit = handleSubmit(async (values) => {
    try {
      const { maskedEmail } = await findEmail.mutateAsync(values);
      onFound(maskedEmail);
    } catch (error) {
      if (!applyServerViolations(error, setError)) handleApiError(error);
    }
  });

  return (
    <form noValidate onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
      <FormField label={t('findEmail.name')} htmlFor="name" error={errors.name?.message} required>
        <Input id="name" autoComplete="name" invalid={!!errors.name} {...register('name')} />
      </FormField>
      <FormField
        label={t('findEmail.phoneNumber')}
        htmlFor="phoneNumber"
        error={errors.phoneNumber?.message}
        required
      >
        <Input
          id="phoneNumber"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="010-1234-5678"
          invalid={!!errors.phoneNumber}
          {...register('phoneNumber')}
        />
      </FormField>
      <Button type="submit" fullWidth loading={findEmail.isPending}>
        {t('findEmail.submit')}
      </Button>
    </form>
  );
}
