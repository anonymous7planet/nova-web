/**
 * 내 정보 변경 폼 (이름 · 휴대폰 · 주소)
 *
 * - 이름은 로그인 정보로 미리 채운다
 * - 휴대폰·주소는 비워 두면 바꾸지 않는다 (`model/schema.ts`)
 * - 서버 입력 오류(violations)는 해당 칸에 표시하고, 그 밖의 오류는 공통 처리기로 보낸다
 *
 * @example
 * <ProfileEditForm onSuccess={() => navigate('/me')} onCancel={() => navigate(-1)} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/features/auth';
import { KoreaCityCode } from '@/features/signup';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';
import { useUpdateProfile } from '../hooks/useUpdateProfile';
import {
  createProfileEditDefaults,
  profileEditSchema,
  type ProfileEditFormValues,
} from '../model/schema';

export interface ProfileEditFormProps {
  /** 저장에 성공했을 때 */
  onSuccess?: () => void;
  /** 취소 버튼을 눌렀을 때 (없으면 취소 버튼을 숨긴다) */
  onCancel?: () => void;
}

export function ProfileEditForm({ onSuccess, onCancel }: ProfileEditFormProps) {
  const { t } = useTranslation();
  const userName = useAuthStore((s) => s.user?.name);
  const update = useUpdateProfile();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProfileEditFormValues>({
    resolver: zodResolver(profileEditSchema),
    defaultValues: createProfileEditDefaults(userName),
  });

  const submit = handleSubmit((values) => {
    update.mutate(values, {
      onSuccess: () => onSuccess?.(),
      onError: (error) => {
        if (!applyServerViolations(error, setError)) handleApiError(error);
      },
    });
  });

  return (
    <form noValidate onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
      <FormField
        label={t('profile.field.name')}
        htmlFor="name"
        error={errors.name?.message}
        required
      >
        <Input id="name" autoComplete="name" invalid={!!errors.name} {...register('name')} />
      </FormField>

      <FormField
        label={t('profile.field.phoneNumber')}
        htmlFor="phoneNumber"
        error={errors.phoneNumber?.message}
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

      <FormField label={t('profile.field.city')} htmlFor="city" error={errors.city?.message}>
        <Select
          id="city"
          placeholder={t('select.placeholder')}
          options={KoreaCityCode.options(t)}
          invalid={!!errors.city}
          {...register('city')}
        />
      </FormField>

      <FormField
        label={t('profile.field.district')}
        htmlFor="district"
        error={errors.district?.message}
      >
        <Input
          id="district"
          autoComplete="address-level2"
          invalid={!!errors.district}
          {...register('district')}
        />
      </FormField>

      <p className="text-sm text-gray-500">{t('profile.hint')}</p>

      <div className="flex gap-2">
        {onCancel && (
          <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
            {t('button.cancel')}
          </Button>
        )}
        <Button type="submit" className="flex-1" loading={update.isPending}>
          {t('button.save')}
        </Button>
      </div>
    </form>
  );
}
