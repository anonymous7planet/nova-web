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
import { validateProfileImages } from '@/features/photo';
import { toYesNo, YesNoCode } from '@/shared/api/codes';
import type { CodeHelpers, CodeItem } from '@/shared/utils/code';
import { isValidDate } from '@/shared/utils/date';
import { rules } from '@/shared/utils/validation';
import { KoreaCityCode } from './codes';
import type { ProfileRequest, SignupRequest } from './types';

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

/** 서버 코드 목록에서 골라야 하는 칸 (목록은 서버에서 받으므로 비었는지만 본다) */
const serverCodeField = () => z.string().min(1, 'validation.select');

/** 글자 수 제한이 있는 선택 칸 */
const optionalText = (max: number) => z.string().trim().max(max, 'validation.tooLong');

/** 닉네임: 2~10자, 한글·영문·숫자 (서버 `@Size(min=2,max=10)`, `@Pattern`) */
export const NICKNAME_REGEX = /^[가-힣a-zA-Z0-9]{2,10}$/;

/** 관심사 개수 (서버 `@Size(min=1, max=5)`) */
export const HOBBY_RANGE = { min: 1, max: 5 } as const;
/** 자기소개 개수와 글자 수 (서버 `@Size(min=1, max=3)`, 제목 100자, 내용 1000자) */
export const INTRODUCTION_LIMIT = { min: 1, max: 3, title: 100, content: 1000 } as const;

const introductionSchema = z.object({
  title: rules.required().max(INTRODUCTION_LIMIT.title, 'validation.tooLong'),
  content: rules.required().max(INTRODUCTION_LIMIT.content, 'validation.tooLong'),
});

/** 반드시 체크해야 하는 약관 */
const requiredAgreement = z.boolean().refine(Boolean, 'auth:signup.validation.agreement');

/**
 * 프로필 칸 규칙. 회원가입과 프로필 수정이 함께 쓴다.
 *
 * nova-api `MemberProfileDto.ProfileUpdateRequest` 와 같은 항목이다
 * (생년월일·성별·계정 정보는 가입 때만 받고 바꿀 수 없다).
 *
 * @example
 * const profileSchema = z.object(profileShape);
 */
export const profileShape = {
  city: codeField(KoreaCityCode),
  district: rules.required(),
  nickname: rules.required().regex(NICKNAME_REGEX, 'auth:signup.validation.nickname'),
  height: rules.required().refine((value) => {
    const height = Number(value);
    return Number.isFinite(height) && height >= HEIGHT_RANGE.min && height <= HEIGHT_RANGE.max;
  }, 'auth:signup.validation.height'),
  bodyType: serverCodeField(),
  mbti: serverCodeField(),
  bloodType: serverCodeField(),
  educationLevel: serverCodeField(),
  elementarySchool: optionalText(100),
  middleSchool: optionalText(100),
  highSchool: optionalText(100),
  university: optionalText(100),
  major: optionalText(100),
  jobCategory: serverCodeField(),
  jobDetail: rules.required(),
  incomeRange: serverCodeField(),
  religion: serverCodeField(),
  isSmoker: codeField(YesNoCode),
  smokingAmount: optionalAmount(true),
  smokeType: z.string().trim(),
  isDrinker: codeField(YesNoCode),
  drinkingAmount: optionalAmount(),
  drinkingType: z.string().trim(),
  maritalStatus: serverCodeField(),
  hasChildren: codeField(YesNoCode),
  marriagePlan: serverCodeField(),
  siblingOrder: serverCodeField(),
  hobbies: z
    .array(z.string())
    .min(HOBBY_RANGE.min, 'auth:signup.validation.hobbies')
    .max(HOBBY_RANGE.max, 'auth:signup.validation.hobbies'),
  introductions: z
    .array(introductionSchema)
    .min(INTRODUCTION_LIMIT.min)
    .max(INTRODUCTION_LIMIT.max),
};

/** 프로필 수정 폼 검사 규칙 */
export const profileSchema = z.object(profileShape);

/** 프로필 수정 폼 값 */
export type ProfileFormValues = z.infer<typeof profileSchema>;

export const signupSchema = z
  .object({
    // 계정·연락처
    email: rules.email(),
    // 이메일 인증 확인증. 인증하면 채워지고, 이메일을 바꾸면 비워진다 (EmailVerificationField)
    emailVerificationToken: z.string().min(1, 'auth:signup.validation.emailVerification'),
    password: rules.password(),
    passwordConfirm: rules.required(),
    name: rules.required(),
    phoneNumber: rules.mobilePhone(),
    ci: z.string().min(1, 'auth:signup.validation.identity'),

    // 가입 때만 받는 프로필 (바꿀 수 없음)
    birthDate: rules
      .required()
      .refine(
        (value) => isValidDate(value, 'YYYY-MM-DD') && dayjs(value).isBefore(dayjs(), 'day'),
        'auth:signup.validation.birthDate',
      ),
    gender: codeField(GenderCode),

    // 주소·프로필 (수정 화면과 같은 규칙)
    ...profileShape,

    // 프로필 사진 3~5장 (서버로는 가입 뒤 사진 API 로 따로 보낸다)
    // 오류 문구 대신 오류 종류(count·type·size)를 넣고, 사진 고르기 칸이 번역해 보여 준다
    photos: z.array(z.custom<File>((value) => value instanceof File)).superRefine((files, ctx) => {
      const error = validateProfileImages(files);
      if (error) ctx.addIssue({ code: 'custom', message: error });
    }),

    // 약관 동의 (위치기반·마케팅은 선택)
    isTermsAgreed: requiredAgreement,
    isPrivacyAgreed: requiredAgreement,
    isLocationAgreed: z.boolean(),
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
  emailVerificationToken: '',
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
  nickname: '',
  bodyType: '',
  incomeRange: '',
  maritalStatus: '',
  hasChildren: '',
  marriagePlan: '',
  siblingOrder: '',
  hobbies: [],
  introductions: [{ title: '', content: '' }],
  photos: [],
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
      'emailVerificationToken',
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
    key: 'basic',
    fields: ['nickname', 'birthDate', 'gender', 'height', 'bodyType', 'mbti', 'bloodType'],
  },
  {
    key: 'career',
    fields: [
      'educationLevel',
      'university',
      'major',
      'highSchool',
      'middleSchool',
      'elementarySchool',
      'jobCategory',
      'jobDetail',
      'incomeRange',
    ],
  },
  {
    key: 'life',
    fields: [
      'religion',
      'isSmoker',
      'smokingAmount',
      'smokeType',
      'isDrinker',
      'drinkingAmount',
      'drinkingType',
      'maritalStatus',
      'hasChildren',
      'marriagePlan',
      'siblingOrder',
    ],
  },
  {
    key: 'intro',
    fields: ['hobbies', 'introductions'],
  },
  {
    key: 'photo',
    fields: ['photos'],
  },
  {
    key: 'agreement',
    fields: ['isTermsAgreed', 'isPrivacyAgreed', 'isLocationAgreed', 'isMarketingAgreed'],
  },
] as const satisfies readonly { key: string; fields: readonly SignupField[] }[];

export type SignupStepKey = (typeof SIGNUP_STEPS)[number]['key'];

/**
 * 서버 오류의 필드 이름을 폼 필드 이름으로 바꾼다.
 * - 서버의 비밀번호 일치 검사(`isPasswordMatch()`)는 `passwordMatch` 로 오므로 확인 칸에 붙인다.
 * - 목록 항목은 `introductions[0].title` 로 오므로 폼 경로 `introductions.0.title` 로 바꾼다.
 *
 * @example
 * toSignupField('passwordMatch');          // 'passwordConfirm'
 * toSignupField('introductions[0].title'); // 'introductions.0.title'
 */
export function toSignupField(serverField: string): string {
  if (serverField === 'passwordMatch') return 'passwordConfirm';
  return serverField.replaceAll(/\[(\d+)\]/g, '.$1');
}

/**
 * 입력칸이 몇 번째 단계(0부터)에 있는지 돌려준다. 없으면 -1.
 *
 * @example findStepIndex('mbti') // 1
 * findStepIndex('introductions.0.title') // 4
 */
export function findStepIndex(field: string): number {
  // 목록 항목(introductions.0.title)은 맨 앞 이름(introductions)으로 찾는다
  const root = field.split(/[.[]/)[0] ?? field;
  return SIGNUP_STEPS.findIndex((step) => (step.fields as readonly string[]).includes(root));
}

/** 빈 글자는 null 로 */
const emptyToNull = (value: string) => (value === '' ? null : value);

/**
 * 폼 값을 서버 요청으로 바꾼다.
 * - 휴대폰 번호: 숫자만 남긴다 (`010-1234-5678` → `01012345678`)
 * - 키·흡연량·주량: 숫자로 바꾼다
 * - 흡연·음주를 "아니오" 로 고르면 상세 값은 보내지 않는다
 * - 학교 등 선택 칸: 비었으면 null
 * - 관심사: 같은 값은 한 번만, 자기소개: 앞뒤 공백 제거
 * - 약관 체크: `Y` / `N`
 *
 * 값은 `signupSchema` 검사를 통과했다고 본다.
 *
 * @example
 * signupApi.signup(toSignupRequest(values));
 */
export function toSignupRequest(values: SignupFormValues): SignupRequest {
  return {
    email: values.email,
    password: values.password,
    passwordConfirm: values.passwordConfirm,
    name: values.name,
    phoneNumber: values.phoneNumber.replaceAll(/\D/g, ''),
    ci: values.ci,
    emailVerificationToken: values.emailVerificationToken || null,
    birthDate: values.birthDate,
    gender: values.gender as SignupRequest['gender'],
    ...toProfileRequest(values),
    isTermsAgreed: toYesNo(values.isTermsAgreed),
    isPrivacyAgreed: toYesNo(values.isPrivacyAgreed),
    isLocationAgreed: toYesNo(values.isLocationAgreed),
    isMarketingAgreed: toYesNo(values.isMarketingAgreed),
  };
}

/**
 * 프로필 폼 값 → nova-api 프로필 요청 (가입·수정 공통)
 *
 * - 빈 학교·전공은 `null`
 * - 흡연·음주가 "아니오" 면 상세 값은 `null`
 * - 관심사는 같은 값을 한 번만, 자기소개는 앞뒤 공백 제거
 *
 * @example
 * profileApi.update(toProfileRequest(values));
 */
export function toProfileRequest(values: ProfileFormValues): ProfileRequest {
  const smoker = values.isSmoker === YesNoCode.YES.code;
  const drinker = values.isDrinker === YesNoCode.YES.code;

  return {
    city: values.city,
    district: values.district,
    nickname: values.nickname,
    mbti: values.mbti as ProfileRequest['mbti'],
    bloodType: values.bloodType as ProfileRequest['bloodType'],
    height: Number(values.height),
    educationLevel: values.educationLevel as ProfileRequest['educationLevel'],
    elementarySchool: emptyToNull(values.elementarySchool),
    middleSchool: emptyToNull(values.middleSchool),
    highSchool: emptyToNull(values.highSchool),
    university: emptyToNull(values.university),
    major: emptyToNull(values.major),
    jobCategory: values.jobCategory as ProfileRequest['jobCategory'],
    jobDetail: values.jobDetail,
    religion: values.religion as ProfileRequest['religion'],
    isSmoker: values.isSmoker as ProfileRequest['isSmoker'],
    smokingAmount: smoker && values.smokingAmount !== '' ? Number(values.smokingAmount) : null,
    smokeType: smoker ? emptyToNull(values.smokeType) : null,
    isDrinker: values.isDrinker as ProfileRequest['isDrinker'],
    drinkingAmount: drinker && values.drinkingAmount !== '' ? Number(values.drinkingAmount) : null,
    drinkingType: drinker ? emptyToNull(values.drinkingType) : null,
    bodyType: values.bodyType,
    incomeRange: values.incomeRange,
    maritalStatus: values.maritalStatus,
    hasChildren: values.hasChildren as ProfileRequest['hasChildren'],
    marriagePlan: values.marriagePlan,
    siblingOrder: values.siblingOrder,
    hobbies: [...new Set(values.hobbies)],
    introductions: values.introductions.map((item) => ({
      title: item.title.trim(),
      content: item.content.trim(),
    })),
  };
}
