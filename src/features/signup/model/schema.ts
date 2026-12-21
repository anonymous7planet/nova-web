/**
 * 회원가입 폼 규칙과 변환
 *
 * - `signupSchema`: 입력 규칙 (Bean Validation 의 `@NotBlank`, `@Pattern` 같은 역할). 서버 DTO 규칙과 맞춘다.
 * - `SIGNUP_STEPS`: 단계별로 검사할 입력칸 목록. "다음" 을 누르면 그 단계 칸만 검사한다.
 * - `toSignupRequest`: 폼 값(글자·체크) → 서버 요청(숫자·Y/N)으로 바꾼다.
 *
 * 오류 문구는 번역 키다. 다른 네임스페이스는 `auth:` 처럼 앞에 붙인다.
 */
import dayjs from 'dayjs';
import { z } from 'zod';
import { GenderCode } from '@/features/auth';
import { toYesNo, YesNoCode } from '@/shared/api/codes';
import type { CodeHelpers, CodeItem } from '@/shared/utils/code';
import { isValidDate } from '@/shared/utils/date';
import { rules } from '@/shared/utils/validation';
import {
  BloodTypeCode,
  EducationLevelCode,
  JobCategoryCode,
  KoreaCityCode,
  MbtiCode,
  ReligionCode,
} from './codes';
import type { SignupRequest } from './types';

/** 키 범위 (cm). 서버 `@DecimalMin(50)`, `@DecimalMax(250)` 과 같다 */
export const HEIGHT_RANGE = { min: 50, max: 250 } as const;

/** 코드 목록 중 하나를 골라야 하는 칸 */
function codeField(codes: CodeHelpers<Record<string, CodeItem>>) {
  return z.string().refine((value) => codes.isValid(value), 'validation.select');
}

/** 비워도 되는 숫자 칸 (0 이상). `integer` 면 정수만 */
function optionalAmount(integer = false) {
  return z
    .string()
    .trim()
    .refine((value) => {
      if (value === '') return true;
      const amount = Number(value);
      return Number.isFinite(amount) && amount >= 0 && (!integer || Number.isInteger(amount));
    }, 'auth:signup.validation.amount');
}

/** 반드시 체크해야 하는 약관 */
const requiredAgreement = z.boolean().refine(Boolean, 'auth:signup.validation.agreement');

export const signupSchema = z
  .object({
    // ① 계정·연락처
    email: rules.email(),
    password: rules.password(),
    passwordConfirm: rules.required(),
    name: rules.required(),
    phoneNumber: rules.mobilePhone(),
    ci: z.string().min(1, 'auth:signup.validation.identity'),
    city: codeField(KoreaCityCode),
    district: rules.required(),

    // ② 프로필
    birthDate: rules
      .required()
      .refine(
        (value) => isValidDate(value, 'YYYY-MM-DD') && dayjs(value).isBefore(dayjs(), 'day'),
        'auth:signup.validation.birthDate',
      ),
    gender: codeField(GenderCode),
    height: rules.required().refine((value) => {
      const height = Number(value);
      return Number.isFinite(height) && height >= HEIGHT_RANGE.min && height <= HEIGHT_RANGE.max;
    }, 'auth:signup.validation.height'),
    mbti: codeField(MbtiCode),
    bloodType: codeField(BloodTypeCode),
    educationLevel: codeField(EducationLevelCode),
    elementarySchool: rules.required(),
    middleSchool: rules.required(),
    highSchool: rules.required(),
    university: z.string().trim(),
    major: z.string().trim(),
    jobCategory: codeField(JobCategoryCode),
    jobDetail: rules.required(),
    religion: codeField(ReligionCode),
    isSmoker: codeField(YesNoCode),
    smokingAmount: optionalAmount(true),
    smokeType: z.string().trim(),
    isDrinker: codeField(YesNoCode),
    drinkingAmount: optionalAmount(),
    drinkingType: z.string().trim(),

    // ③ 약관 동의
    isTermsAgreed: requiredAgreement,
    isPrivacyAgreed: requiredAgreement,
    isLocationAgreed: requiredAgreement,
    isMarketingAgreed: z.boolean(),
  })
  .refine((values) => values.password === values.passwordConfirm, {
    path: ['passwordConfirm'],
    message: 'auth:signup.validation.passwordMismatch',
    // 두 칸 모두 형식이 맞을 때만 비교한다 (다른 칸 오류와 상관없이 검사)
    when: ({ value }) => {
      const v = value as { password?: unknown; passwordConfirm?: unknown };
      return (
        typeof v.password === 'string' &&
        typeof v.passwordConfirm === 'string' &&
        v.passwordConfirm !== ''
      );
    },
  });

export type SignupFormValues = z.infer<typeof signupSchema>;
export type SignupField = keyof SignupFormValues;

/** 폼 처음 값 (선택 칸은 비워 두어 사용자가 직접 고르게 한다) */
export const SIGNUP_DEFAULT_VALUES: SignupFormValues = {
  email: '',
  password: '',
  passwordConfirm: '',
  name: '',
  phoneNumber: '',
  ci: '',
  city: '',
  district: '',
  birthDate: '',
  gender: '',
  height: '',
  mbti: '',
  bloodType: '',
  educationLevel: '',
  elementarySchool: '',
  middleSchool: '',
  highSchool: '',
  university: '',
  major: '',
  jobCategory: '',
  jobDetail: '',
  religion: '',
  isSmoker: '',
  smokingAmount: '',
  smokeType: '',
  isDrinker: '',
  drinkingAmount: '',
  drinkingType: '',
  isTermsAgreed: false,
  isPrivacyAgreed: false,
  isLocationAgreed: false,
  isMarketingAgreed: false,
};

/** 단계별 입력칸 (순서 = 화면 순서) */
export const SIGNUP_STEPS = [
  {
    key: 'account',
    fields: [
      'email',
      'password',
      'passwordConfirm',
      'name',
      'phoneNumber',
      'ci',
      'city',
      'district',
    ],
  },
  {
    key: 'profile',
    fields: [
      'birthDate',
      'gender',
      'height',
      'mbti',
      'bloodType',
      'educationLevel',
      'elementarySchool',
      'middleSchool',
      'highSchool',
      'university',
      'major',
      'jobCategory',
      'jobDetail',
      'religion',
      'isSmoker',
      'smokingAmount',
      'smokeType',
      'isDrinker',
      'drinkingAmount',
      'drinkingType',
    ],
  },
  {
    key: 'agreement',
    fields: ['isTermsAgreed', 'isPrivacyAgreed', 'isLocationAgreed', 'isMarketingAgreed'],
  },
] as const satisfies readonly { key: string; fields: readonly SignupField[] }[];

export type SignupStepKey = (typeof SIGNUP_STEPS)[number]['key'];

/**
 * 서버 오류의 필드 이름을 폼 필드 이름으로 바꾼다.
 * 서버의 비밀번호 일치 검사(`isPasswordMatch()`)는 `passwordMatch` 로 오므로 확인 칸에 붙인다.
 *
 * @example toSignupField('passwordMatch') // 'passwordConfirm'
 */
export function toSignupField(serverField: string): string {
  return serverField === 'passwordMatch' ? 'passwordConfirm' : serverField;
}

/**
 * 입력칸이 몇 번째 단계(0부터)에 있는지 돌려준다. 없으면 -1.
 *
 * @example findStepIndex('mbti') // 1
 */
export function findStepIndex(field: string): number {
  return SIGNUP_STEPS.findIndex((step) => (step.fields as readonly string[]).includes(field));
}

/** 빈 글자는 null 로 */
const emptyToNull = (value: string) => (value === '' ? null : value);

/**
 * 폼 값을 서버 요청으로 바꾼다.
 * - 휴대폰 번호: 숫자만 남긴다 (`010-1234-5678` → `01012345678`)
 * - 키·흡연량·주량: 숫자로 바꾼다
 * - 흡연·음주를 "아니오" 로 고르면 상세 값은 보내지 않는다
 * - 약관 체크: `Y` / `N`
 *
 * 값은 `signupSchema` 검사를 통과했다고 본다.
 *
 * @example
 * signupApi.signup(toSignupRequest(values));
 */
export function toSignupRequest(values: SignupFormValues): SignupRequest {
  const smoker = values.isSmoker === YesNoCode.YES.code;
  const drinker = values.isDrinker === YesNoCode.YES.code;

  return {
    email: values.email,
    password: values.password,
    passwordConfirm: values.passwordConfirm,
    name: values.name,
    phoneNumber: values.phoneNumber.replaceAll(/\D/g, ''),
    ci: values.ci,
    city: values.city,
    district: values.district,

    birthDate: values.birthDate,
    gender: values.gender as SignupRequest['gender'],
    mbti: values.mbti as SignupRequest['mbti'],
    bloodType: values.bloodType as SignupRequest['bloodType'],
    height: Number(values.height),
    educationLevel: values.educationLevel as SignupRequest['educationLevel'],
    elementarySchool: values.elementarySchool,
    middleSchool: values.middleSchool,
    highSchool: values.highSchool,
    university: emptyToNull(values.university),
    major: emptyToNull(values.major),
    jobCategory: values.jobCategory as SignupRequest['jobCategory'],
    jobDetail: values.jobDetail,
    religion: values.religion as SignupRequest['religion'],
    isSmoker: values.isSmoker as SignupRequest['isSmoker'],
    smokingAmount: smoker && values.smokingAmount !== '' ? Number(values.smokingAmount) : null,
    smokeType: smoker ? emptyToNull(values.smokeType) : null,
    isDrinker: values.isDrinker as SignupRequest['isDrinker'],
    drinkingAmount: drinker && values.drinkingAmount !== '' ? Number(values.drinkingAmount) : null,
    drinkingType: drinker ? emptyToNull(values.drinkingType) : null,

    isTermsAgreed: toYesNo(values.isTermsAgreed),
    isPrivacyAgreed: toYesNo(values.isPrivacyAgreed),
    isLocationAgreed: toYesNo(values.isLocationAgreed),
    isMarketingAgreed: toYesNo(values.isMarketingAgreed),
  };
}
