/**
 * 자주 묻는 질문 (`/faq`): 분류 탭 + 펼치고 접는 목록 + 1:1 문의 버튼
 */
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { FAQ_CATEGORIES, useFaqs, type Faq } from '@/features/faq';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { PageLoading } from '@/shared/ui/PageLoading';
import { Tabs } from '@/shared/ui/Tabs';

export default function FaqPage() {
  const { t } = useTranslation('faq');
  const { data, isPending, isError, refetch } = useFaqs();

  // 질문이 있는 분류만 탭으로 보여 준다
  const tabs = data && [
    { value: 'ALL', label: t('category.ALL'), content: <FaqList faqs={data} /> },
    ...FAQ_CATEGORIES.filter((c) => data.some((faq) => faq.category === c)).map((category) => ({
      value: category,
      label: t(`category.${category}`),
      content: <FaqList faqs={data.filter((faq) => faq.category === category)} />,
    })),
  ];

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <h1 className="text-2xl font-bold">{t('title')}</h1>
      {isPending ? (
        <PageLoading />
      ) : isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : data.length === 0 ? (
        <EmptyState message={t('empty')} />
      ) : (
        <Tabs label={t('categoryLabel')} items={tabs ?? []} />
      )}
      <Link to="/inquiry" className={buttonVariants({ className: 'self-center' })}>
        {t('askInquiry')}
      </Link>
    </section>
  );
}

function FaqList({ faqs }: { faqs: readonly Faq[] }) {
  return (
    <ul className="mt-3 flex flex-col gap-2">
      {faqs.map((faq) => (
        <li key={faq.faqId}>
          <Card padding="sm">
            <details>
              <summary className="cursor-pointer font-medium break-keep">{faq.question}</summary>
              <p className="mt-2 text-sm break-words whitespace-pre-wrap text-muted-foreground">
                {faq.answer}
              </p>
            </details>
          </Card>
        </li>
      ))}
    </ul>
  );
}
