/**
 * 1:1 문의하기 (`/inquiry`). 접수하면 접수 번호를 크게 보여 준다 (새로고침하면 사라진다).
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { InquiryForm, type CreatedInquiry } from '@/features/inquiry';
import { useCopyToClipboard } from '@/shared/hooks/useCopyToClipboard';
import { Button } from '@/shared/ui/Button';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';

export default function InquiryPage() {
  const { t } = useTranslation('inquiry');
  const [created, setCreated] = useState<CreatedInquiry | null>(null);
  const { copy, copied } = useCopyToClipboard();

  return (
    <section className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <h1 className="text-2xl font-bold">{t('title')}</h1>
      {created ? (
        <Card className="flex flex-col items-center gap-3 text-center">
          <h2 className="font-bold">{t('done.title')}</h2>
          <p className="text-sm text-muted-foreground">{t('inquiryNo')}</p>
          <p className="text-2xl font-bold tracking-wider text-primary">{created.inquiryNo}</p>
          <Button variant="outline" onClick={() => void copy(created.inquiryNo)}>
            {copied ? t('done.copied') : t('done.copy')}
          </Button>
          <p className="text-sm break-keep">{t('done.keep')}</p>
          <Link to="/inquiry/lookup" className={buttonVariants()}>
            {t('lookup.title')}
          </Link>
        </Card>
      ) : (
        <>
          <Link to="/inquiry/lookup" className="self-start font-medium text-primary underline">
            {t('lookup.title')}
          </Link>
          <Card>
            <InquiryForm onCreated={setCreated} />
          </Card>
        </>
      )}
    </section>
  );
}
