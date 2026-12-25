/**
 * 1:1 문의 답변 확인 (`/inquiry/lookup`)
 */
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { InquiryLookup } from '@/features/inquiry';

export default function InquiryLookupPage() {
  const { t } = useTranslation('inquiry');
  return (
    <section className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <h1 className="text-2xl font-bold">{t('lookup.title')}</h1>
      <Link to="/inquiry" className="self-start font-medium text-primary underline">
        {t('title')}
      </Link>
      <InquiryLookup />
    </section>
  );
}
