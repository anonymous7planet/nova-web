/**
 * 회원가입 ⑥ 프로필 사진 3~5장 고르기
 *
 * 여기서는 고르기만 한다. 실제 올리기는 가입이 끝나 로그인 토큰을 받은 뒤
 * 공통 사진 API(`PUT /members/me/profile-images`)로 보낸다 (`SignupForm` 참고).
 */
import { Controller, useFormContext } from 'react-hook-form';
import { ProfileImagePicker, type ProfileImageError } from '@/features/photo';
import type { SignupFormValues } from '../model/schema';

export function PhotoStep() {
  const { control, trigger } = useFormContext<SignupFormValues>();

  return (
    <Controller
      control={control}
      name="photos"
      render={({ field, fieldState }) => (
        <ProfileImagePicker
          files={field.value}
          onChange={(files) => {
            field.onChange(files);
            // 오류가 보이는 중이면 고칠 때마다 다시 검사해 바로 지운다
            if (fieldState.invalid) void trigger('photos');
          }}
          inputRef={field.ref}
          // 스키마는 오류 종류(count·type·size)를 message 에 담는다
          error={(fieldState.error?.message as ProfileImageError | undefined) ?? null}
        />
      )}
    />
  );
}
