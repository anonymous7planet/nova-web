/**
 * 선택 약관 동의 설정 (위치기반 서비스·마케팅 활용)
 *
 * 스위치를 바꾸면 바로 서버에 저장한다 (`PUT /members/me/agreements`).
 * 필수 약관(이용약관·개인정보)은 철회할 수 없어서 보여 주지 않는다 (철회하려면 탈퇴).
 *
 * @example
 * <AgreementSettings agreements={info.account.agreements} />
 */
import { useTranslation } from 'react-i18next';
import type { Agreements } from '@/features/profile';
import { fromYesNo } from '@/shared/api/codes';
import { Switch } from '@/shared/ui/Switch';
import { useUpdateAgreements } from '../hooks/useAccount';

export interface AgreementSettingsProps {
  agreements: Agreements;
}

export function AgreementSettings({ agreements }: AgreementSettingsProps) {
  const { t } = useTranslation();
  const update = useUpdateAgreements();
  const current = {
    isLocationAgreed: fromYesNo(agreements.isLocationAgreed),
    isMarketingAgreed: fromYesNo(agreements.isMarketingAgreed),
  };

  const change = (key: keyof typeof current) => (checked: boolean) =>
    update.mutate({ ...current, [key]: checked });

  return (
    <div className="flex flex-col divide-y divide-gray-100">
      <Switch
        label={t('settings.agreements.location')}
        description={t('settings.agreements.locationDesc')}
        checked={current.isLocationAgreed}
        onCheckedChange={change('isLocationAgreed')}
        disabled={update.isPending}
      />
      <Switch
        label={t('settings.agreements.marketing')}
        description={t('settings.agreements.marketingDesc')}
        checked={current.isMarketingAgreed}
        onCheckedChange={change('isMarketingAgreed')}
        disabled={update.isPending}
      />
    </div>
  );
}
