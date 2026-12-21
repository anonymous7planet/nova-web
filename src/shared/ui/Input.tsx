/**
 * 입력칸. react-hook-form 의 `register()` 결과를 그대로 넘길 수 있다.
 *
 * @example <Input type="email" invalid={!!errors.email} {...register('email')} />
 */
import type { InputHTMLAttributes, Ref } from 'react';
import { cn } from '@/shared/utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** 오류 상태 (빨간 테두리) */
  invalid?: boolean;
  ref?: Ref<HTMLInputElement>;
}

export function Input({ className, invalid, ...props }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cn(
        'h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-base outline-none',
        'focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-gray-100',
        invalid && 'border-red-500 focus:border-red-500 focus:ring-red-500/20',
        className,
      )}
      {...props}
    />
  );
}
