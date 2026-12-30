import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { handleApiError } from '@/shared/api/errorHandler';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { PasswordInput } from '@/shared/ui/PasswordInput';
import { formatDateTime } from '@/shared/utils/date';
import { inquiryApi, type InquiryDetail } from './api';
import { lookupSchema, type LookupFormValues } from './schema';

/** 서버 오류 코드 → 화면 안내 문구 키 */
const ERROR_KEYS: Record<string, 'notFound' | 'tooMany'> = {
  'MEMBER-404-11': 'notFound',
  'MEMBER-429-02': 'tooMany',
};

/**
 * 접수 번호와 비밀번호로 내 문의와 답변을 본다. 입력한 값은 어디에도 저장하지 않는다.
 *
 * @example <InquiryLookup />
 */
export function InquiryLookup() {
  const { t } = useTranslation('inquiry');
  const { t: tc } = useTranslation();
  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors },
  } = useForm<LookupFormValues>({
    resolver: zodResolver(lookupSchema),
    defaultValues: { inquiryNo: '', password: '' },
  });
  const { mutate, data, error, isPending, reset } = useMutation({
    mutationFn: inquiryApi.lookup,
    gcTime: 0,
    meta: { skipGlobalErrorHandler: true },
    onError: (e) => {
      if (!isNovaApiError(e) || !ERROR_KEYS[e.code]) handleApiError(e);
    },
  });
  const errorKey = isNovaApiError(error) ? ERROR_KEYS[error.code] : undefined;
  const message = (key?: string) => (key ? tc(key) : undefined);

  if (data) {
    return (
      <>
        <Result detail={data} />
        <Button
          variant="outline"
          className="self-center"
          onClick={() => {
            reset();
            resetForm();
          }}
        >
          {t('lookup.again')}
        </Button>
      </>
    );
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={handleSubmit((values) => mutate(values))}
    >
      <FormField
        label={t('inquiryNo')}
        htmlFor="inquiryNo"
        error={message(errors.inquiryNo?.message)}
        required
      >
        <Input
          id="inquiryNo"
          autoComplete="off"
          autoCapitalize="characters"
          maxLength={20}
          invalid={Boolean(errors.inquiryNo)}
          {...register('inquiryNo')}
        />
      </FormField>
      <FormField
        label={t('form.password')}
        htmlFor="password"
        error={message(errors.password?.message)}
        required
      >
        <PasswordInput
          id="password"
          autoComplete="off"
          maxLength={20}
          invalid={Boolean(errors.password)}
          {...register('password')}
        />
      </FormField>
      {errorKey && (
        <p role="alert" className="text-sm text-danger">
          {t(`lookup.${errorKey}`)}
        </p>
      )}
      <Button type="submit" size="lg" disabled={isPending}>
        {t('lookup.submit')}
      </Button>
    </form>
  );
}

function Result({ detail }: { detail: InquiryDetail }) {
  const { t } = useTranslation('inquiry');
  return (
    <>
      <Card as="article">
        <Badge variant={detail.status === 'ANSWERED' ? 'solid' : 'neutral'}>
          {t(`status.${detail.status}`)}
        </Badge>
        <h2 className="mt-2 font-bold break-keep">{detail.title}</h2>
        <p className="text-sm text-muted-foreground">
          {t(`category.${detail.category}`)} · {formatDateTime(detail.inquiredAt)}
        </p>
        <p className="mt-3 break-words whitespace-pre-wrap">{detail.content}</p>
      </Card>
      <Card as="article">
        <h2 className="font-bold">{t('lookup.answer')}</h2>
        {detail.answer ? (
          <>
            <p className="text-sm text-muted-foreground">{formatDateTime(detail.answeredAt)}</p>
            <p className="mt-3 break-words whitespace-pre-wrap">{detail.answer}</p>
          </>
        ) : (
          <p className="mt-2 text-muted-foreground">{t('lookup.waiting')}</p>
        )}
      </Card>
    </>
  );
}
