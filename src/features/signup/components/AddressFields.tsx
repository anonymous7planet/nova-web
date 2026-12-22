/**
 * 거주지 입력칸 (시/도 선택 + 구/군 입력). 회원가입 ① 단계와 프로필 수정에서 함께 쓴다.
 */
import { useTranslation } from 'react-i18next';
import { KoreaCityCode } from '../model/codes';
import { SelectField, TextField } from './fields';

export function AddressFields() {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();

  return (
    <>
      <SelectField name="city" options={KoreaCityCode.options(tCommon)} required />
      <TextField
        name="district"
        autoComplete="address-level2"
        placeholder={t('signup.placeholder.district')}
        required
      />
    </>
  );
}
