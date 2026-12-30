import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useCodeLanguage } from '@/shared/hooks/useCodeLanguage';
import { Button } from '@/shared/ui/Button';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';
import { Modal } from '@/shared/ui/Modal';
import { displayApi, MAX_BANNERS, MAX_POPUPS, type DisplayItem } from './api';
import { hideToday, isHidden, toSafeLink } from './model';

/**
 * 첫 화면의 띠 배너(최대 2개)와 팝업(앞에서부터 하나씩, 최대 3개).
 * 조회에 실패하면 아무것도 보이지 않는다 (소개 화면은 그대로).
 *
 * @example <HomeDisplays />
 */
export function HomeDisplays() {
  const language = useCodeLanguage();
  const { data } = useQuery({
    queryKey: ['displays', language],
    queryFn: displayApi.list,
    meta: { skipGlobalErrorHandler: true },
  });
  const [closed, setClosed] = useState<readonly number[]>([]);
  const close = (id: number) => setClosed((prev) => [...prev, id]);

  const banners = (data?.banners ?? [])
    .filter((item) => !isHidden(item.displayId))
    .slice(0, MAX_BANNERS)
    .filter((item) => !closed.includes(item.displayId));
  const popup = (data?.popups ?? [])
    .slice(0, MAX_POPUPS)
    .find((item) => !closed.includes(item.displayId) && !isHidden(item.displayId));

  return (
    <>
      {banners.length > 0 && (
        <ul className="mb-4 flex flex-col gap-2">
          {banners.map((banner) => (
            <li key={banner.displayId}>
              <Banner item={banner} onClose={() => close(banner.displayId)} />
            </li>
          ))}
        </ul>
      )}
      {popup && <Popup item={popup} onClose={() => close(popup.displayId)} />}
    </>
  );
}

function Banner({ item, onClose }: { item: DisplayItem; onClose: () => void }) {
  const { t } = useTranslation('display');
  return (
    <Card padding="sm">
      <p className="font-semibold wrap-anywhere break-keep">{item.title}</p>
      {item.content && <p className="text-sm wrap-anywhere whitespace-pre-wrap">{item.content}</p>}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <LinkButton item={item} />
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          onClick={() => {
            hideToday(item.displayId);
            onClose();
          }}
        >
          {t('hideToday')}
        </Button>
      </div>
    </Card>
  );
}

function Popup({ item, onClose }: { item: DisplayItem; onClose: () => void }) {
  const { t } = useTranslation('display');
  return (
    <Modal
      open
      size="sm"
      title={item.title}
      onClose={onClose}
      className={item.shape === 'BOTTOM_POPUP' ? 'mb-0 w-full max-w-full rounded-b-none' : ''}
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() => {
              hideToday(item.displayId);
              onClose();
            }}
          >
            {t('hideToday')}
          </Button>
          <LinkButton item={item} onNavigate={onClose} />
        </>
      }
    >
      <p className="wrap-anywhere whitespace-pre-wrap">{item.content}</p>
    </Modal>
  );
}

function LinkButton({ item, onNavigate }: { item: DisplayItem; onNavigate?: () => void }) {
  const link = toSafeLink(item.linkUrl);
  if (!item.buttonText || !link) return null;
  const className = buttonVariants({ size: 'sm' });
  return link.internal ? (
    <Link to={link.url} className={className} onClick={onNavigate}>
      {item.buttonText}
    </Link>
  ) : (
    <a href={link.url} target="_blank" rel="noopener noreferrer" className={className}>
      {item.buttonText}
    </a>
  );
}
