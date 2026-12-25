/**
 * 문의 입력 규칙. 글자 수는 서버 `GuestInquiryDto` 와 같다. 문구는 번역 키.
 */
import { z } from 'zod';
import { rules } from '@/shared/utils/validation';
import { INQUIRY_CATEGORIES } from './api';

const TOO_LONG = 'validation.tooLong';

export const inquirySchema = z.object({
  category: z.enum(INQUIRY_CATEGORIES, 'validation.select'),
  name: rules.required().max(50, TOO_LONG),
  email: rules.email().max(100, TOO_LONG),
  title: rules.required().max(100, TOO_LONG),
  content: rules.required().max(2000, TOO_LONG),
  password: z.string().min(6, 'validation.lookupPassword').max(20, 'validation.lookupPassword'),
  agreed: z.boolean().refine((value) => value, 'validation.agree'),
});
export type InquiryFormValues = z.infer<typeof inquirySchema>;

export const lookupSchema = z.object({
  inquiryNo: rules.required().max(20, TOO_LONG),
  password: z.string().min(1, 'validation.required').max(20, TOO_LONG),
});
export type LookupFormValues = z.infer<typeof lookupSchema>;
