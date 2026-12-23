/**
 * 프로필 수정 폼 (nova-api `PUT /members/me/profile`)
 *
 * 회원가입과 같은 칸·검사 규칙(`ProfileFields`, `profileSchema`)을 한 화면에 모은다.
 * 서버 입력 오류(`introductions[0].title` 등)는 그 칸 아래에 보여 준다.
 *
 * @example
 * const { data: info } = useMyInfo();
 * {info && <ProfileEditForm info={info} onSuccess={() => navigate('/me')} />}
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  ProfileFields,
  profileSchema,
  toSignupField,
  type ProfileFormValues,
} from '@/features/signup';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { Button } from '@/shared/ui/Button';
import { useUpdateProfile } from '../hooks/useMyInfo';
import { toProfileFormValues } from '../model/schema';
import type { MyInfo } from '../model/types';

export interface ProfileEditFormProps {
  /** 지금 내 정보 (폼 기본값) */
  info: MyInfo;
  /** 저장에 성공했을 때 */
  onSuccess?: () => void;
  /** 취소 버튼을 눌렀을 때 (없으면 취소 버튼을 숨긴다) */
  onCancel?: () => void;
}

export function ProfileEditForm({ info, onSuccess, onCancel }: ProfileEditFormProps) {
  const { t } = useTranslation();
  const update = useUpdateProfile();
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: toProfileFormValues(info),
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      await update.mutateAsync(values);
      onSuccess?.();
    } catch (error) {
      if (!applyServerViolations(error, form.setError, { mapField: toSignupField })) {
        handleApiError(error);
      }
    }
  });

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={(e) => void submit(e)} className="flex flex-col gap-8">
        <ProfileFields />
        <p className="text-sm text-muted-foreground">{t('profile.hint')}</p>
        <div className="sticky bottom-0 -mx-5 flex gap-2 border-t border-border bg-card px-5 py-3">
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
    </FormProvider>
  );
}
