import dayjs from 'dayjs';
import {
  findStepIndex,
  SIGNUP_DEFAULT_VALUES,
  SIGNUP_STEPS,
  signupSchema,
  toSignupField,
  toSignupRequest,
  type SignupFormValues,
} from './schema';

/** 규칙을 모두 통과하는 폼 값 */
export const VALID_VALUES: SignupFormValues = {
  ...SIGNUP_DEFAULT_VALUES,
  email: 'new@nova.com',
  emailVerificationToken: 'email-token',
  password: 'Nova1234!',
  passwordConfirm: 'Nova1234!',
  name: '홍길동',
  phoneNumber: '010-1234-5678',
  ci: 'dev-ci-1',
  city: '서울특별시',
  district: '강남구',
  birthDate: '1990-01-01',
  gender: 'M',
  height: '175.5',
  mbti: 'ISTJ',
  bloodType: 'A+',
  educationLevel: 'UNIVERSITY',
  elementarySchool: '가초등학교',
  middleSchool: '나중학교',
  highSchool: '다고등학교',
  jobCategory: 'OFFICE',
  jobDetail: '개발자',
  religion: 'NONE',
  isSmoker: 'N',
  isDrinker: 'Y',
  drinkingAmount: '1.5',
  drinkingType: '맥주',
  nickname: '길동이',
  bodyType: 'NORMAL',
  incomeRange: 'PRIVATE',
  maritalStatus: 'SINGLE',
  hasChildren: 'N',
  marriagePlan: 'WITHIN_1Y',
  siblingOrder: 'FIRST',
  hobbies: ['TRAVEL', 'MOVIE'],
  introductions: [{ title: ' 안녕하세요 ', content: '반갑습니다.' }],
  photos: ['a.jpg', 'b.jpg', 'c.jpg'].map((name) => new File(['x'], name, { type: 'image/jpeg' })),
  isTermsAgreed: true,
  isPrivacyAgreed: true,
  isLocationAgreed: true,
};

/** 규칙 검사 후 오류가 난 칸과 문구 */
function issuesOf(values: Partial<SignupFormValues>) {
  const result = signupSchema.safeParse({ ...VALID_VALUES, ...values });
  return result.success
    ? {}
    : Object.fromEntries(result.error.issues.map((i) => [i.path[0], i.message]));
}

describe('signupSchema', () => {
  it('올바른 값은 통과한다', () => {
    expect(signupSchema.safeParse(VALID_VALUES).success).toBe(true);
  });

  it('비밀번호가 서로 다르면 확인 칸에 오류', () => {
    expect(issuesOf({ passwordConfirm: 'Nova1234@' })).toEqual({
      passwordConfirm: 'auth:signup.validation.passwordMismatch',
    });
  });

  it('다른 칸에 오류가 있어도 비밀번호 불일치를 함께 알려 준다', () => {
    expect(issuesOf({ email: 'not-email', passwordConfirm: 'other' })).toEqual({
      email: 'validation.email',
      passwordConfirm: 'auth:signup.validation.passwordMismatch',
    });
  });

  it('비밀번호는 nova-api 규칙을 따른다 (대문자 필수)', () => {
    expect(issuesOf({ password: 'nova1234!', passwordConfirm: 'nova1234!' })).toEqual({
      password: 'validation.password',
    });
  });

  it('이메일 인증을 하지 않으면(확인증 없음) 오류', () => {
    expect(issuesOf({ emailVerificationToken: '' })).toEqual({
      emailVerificationToken: 'auth:signup.validation.emailVerification',
    });
  });

  it('본인인증을 하지 않으면 오류', () => {
    expect(issuesOf({ ci: '' })).toEqual({ ci: 'auth:signup.validation.identity' });
  });

  it('시/도는 목록에 없는 값이면, 서버 코드 칸은 비어 있으면 고르지 않은 것으로 본다', () => {
    // 서버 코드(mbti·bloodType 등)는 목록을 서버에서 받으므로 비었는지만 본다
    expect(issuesOf({ city: '서울', mbti: '', bloodType: '' })).toEqual({
      city: 'validation.select',
      mbti: 'validation.select',
      bloodType: 'validation.select',
    });
  });

  it.each(['49.9', '250.1', 'abc'])('키 %s 는 범위 오류', (height) => {
    expect(issuesOf({ height })).toEqual({ height: 'auth:signup.validation.height' });
  });

  it.each(['50', '250', '180.5'])('키 %s 는 통과', (height) => {
    expect(issuesOf({ height })).toEqual({});
  });

  it('생년월일은 오늘 이전이어야 한다', () => {
    const today = dayjs().format('YYYY-MM-DD');
    expect(issuesOf({ birthDate: today })).toEqual({
      birthDate: 'auth:signup.validation.birthDate',
    });
    expect(issuesOf({ birthDate: '1990-02-30' })).toEqual({
      birthDate: 'auth:signup.validation.birthDate',
    });
  });

  it('흡연량은 0 이상의 정수, 주량은 0 이상의 숫자', () => {
    expect(issuesOf({ smokingAmount: '1.5', drinkingAmount: '-1' })).toEqual({
      smokingAmount: 'auth:signup.validation.amount',
      drinkingAmount: 'auth:signup.validation.amount',
    });
    expect(issuesOf({ smokingAmount: '10', drinkingAmount: '0.5' })).toEqual({});
  });

  it('필수 약관을 체크하지 않으면 오류, 위치기반·마케팅은 선택', () => {
    expect(
      issuesOf({ isPrivacyAgreed: false, isLocationAgreed: false, isMarketingAgreed: false }),
    ).toEqual({
      isPrivacyAgreed: 'auth:signup.validation.agreement',
    });
  });

  it('학교 칸은 비워도 된다 (서버에서 선택)', () => {
    expect(issuesOf({ elementarySchool: '', middleSchool: '', highSchool: '' })).toEqual({});
  });

  it.each([
    ['가', 'auth:signup.validation.nickname'],
    ['열한글자닉네임입니다요', 'auth:signup.validation.nickname'],
    ['nick name', 'auth:signup.validation.nickname'],
  ])('닉네임 %j 는 오류', (nickname, message) => {
    expect(issuesOf({ nickname })).toEqual({ nickname: message });
  });

  it('닉네임은 2~10자 한글·영문·숫자면 통과', () => {
    expect(issuesOf({ nickname: 'Nova2' })).toEqual({});
  });

  it('서버 코드 칸을 고르지 않으면 선택 오류', () => {
    expect(issuesOf({ bodyType: '', siblingOrder: '' })).toEqual({
      bodyType: 'validation.select',
      siblingOrder: 'validation.select',
    });
  });

  it('관심사는 1~5개', () => {
    expect(issuesOf({ hobbies: [] })).toEqual({ hobbies: 'auth:signup.validation.hobbies' });
    expect(issuesOf({ hobbies: ['A', 'B', 'C', 'D', 'E', 'F'] })).toEqual({
      hobbies: 'auth:signup.validation.hobbies',
    });
    expect(issuesOf({ hobbies: ['A', 'B', 'C', 'D', 'E'] })).toEqual({});
  });

  it('자기소개는 제목·내용이 필요하고 글자 수를 넘으면 오류', () => {
    const result = signupSchema.safeParse({
      ...VALID_VALUES,
      introductions: [{ title: '', content: 'a'.repeat(1001) }],
    });
    expect(result.success).toBe(false);
    const messages = result.success
      ? []
      : result.error.issues.map((issue) => [issue.path.join('.'), issue.message]);
    expect(messages).toEqual([
      ['introductions.0.title', 'validation.required'],
      ['introductions.0.content', 'validation.tooLong'],
    ]);
  });
});

describe('signupSchema 프로필 사진', () => {
  const photo = (name: string) => new File(['x'], name, { type: 'image/jpeg' });

  it.each([0, 2])('사진 %i장 → 개수 오류', (count) => {
    const photos = Array.from({ length: count }, (_, i) => photo(`${i}.jpg`));
    const result = signupSchema.safeParse({ ...VALID_VALUES, photos });
    expect(result.error?.issues[0]).toMatchObject({ path: ['photos'], message: 'count' });
  });

  it.each([3, 5])('사진 %i장 → 통과', (count) => {
    const photos = Array.from({ length: count }, (_, i) => photo(`${i}.jpg`));
    expect(signupSchema.safeParse({ ...VALID_VALUES, photos }).success).toBe(true);
  });

  it('JPEG·PNG 가 아니면 형식 오류', () => {
    const gif = new File(['x'], 'a.gif', { type: 'image/gif' });
    const result = signupSchema.safeParse({
      ...VALID_VALUES,
      photos: [photo('a.jpg'), photo('b.jpg'), gif],
    });
    expect(result.error?.issues[0]).toMatchObject({ path: ['photos'], message: 'type' });
  });

  it('가입 요청에는 사진을 넣지 않는다 (사진은 가입 뒤 사진 API 로 따로 보낸다)', () => {
    expect(toSignupRequest(VALID_VALUES)).not.toHaveProperty('photos');
  });
});

describe('SIGNUP_STEPS', () => {
  it('일곱 단계의 칸을 합치면 폼의 모든 칸과 같다 (빠뜨린 칸이 없다)', () => {
    expect(SIGNUP_STEPS).toHaveLength(7);
    const stepFields = SIGNUP_STEPS.flatMap((step) => step.fields).toSorted();
    expect(stepFields).toEqual(Object.keys(SIGNUP_DEFAULT_VALUES).toSorted());
  });

  it.each([
    ['email', 0],
    ['nickname', 1],
    ['mbti', 1],
    ['incomeRange', 2],
    ['religion', 3],
    ['maritalStatus', 3],
    ['hobbies', 4],
    ['introductions.0.title', 4],
    ['introductions[1].content', 4],
    ['photos', 5],
    ['isTermsAgreed', 6],
    ['unknown', -1],
  ])('findStepIndex(%s) → %i', (field, expected) => {
    expect(findStepIndex(field)).toBe(expected);
  });

  it('서버의 passwordMatch 오류는 비밀번호 확인 칸으로 바꾼다', () => {
    expect(toSignupField('passwordMatch')).toBe('passwordConfirm');
    expect(toSignupField('email')).toBe('email');
  });

  it('서버의 목록 항목 경로(introductions[0].title)는 폼 경로로 바꾼다', () => {
    expect(toSignupField('introductions[0].title')).toBe('introductions.0.title');
  });
});

describe('toSignupRequest', () => {
  it('폼 값을 nova-api 요청 형식으로 바꾼다', () => {
    expect(toSignupRequest(VALID_VALUES)).toEqual({
      email: 'new@nova.com',
      password: 'Nova1234!',
      passwordConfirm: 'Nova1234!',
      name: '홍길동',
      phoneNumber: '01012345678',
      ci: 'dev-ci-1',
      emailVerificationToken: 'email-token',
      city: '서울특별시',
      district: '강남구',
      birthDate: '1990-01-01',
      gender: 'M',
      mbti: 'ISTJ',
      bloodType: 'A+',
      height: 175.5,
      educationLevel: 'UNIVERSITY',
      elementarySchool: '가초등학교',
      middleSchool: '나중학교',
      highSchool: '다고등학교',
      university: null,
      major: null,
      jobCategory: 'OFFICE',
      jobDetail: '개발자',
      religion: 'NONE',
      isSmoker: 'N',
      smokingAmount: null,
      smokeType: null,
      isDrinker: 'Y',
      drinkingAmount: 1.5,
      drinkingType: '맥주',
      nickname: '길동이',
      bodyType: 'NORMAL',
      incomeRange: 'PRIVATE',
      maritalStatus: 'SINGLE',
      hasChildren: 'N',
      marriagePlan: 'WITHIN_1Y',
      siblingOrder: 'FIRST',
      hobbies: ['TRAVEL', 'MOVIE'],
      introductions: [{ title: '안녕하세요', content: '반갑습니다.' }],
      isTermsAgreed: 'Y',
      isPrivacyAgreed: 'Y',
      isLocationAgreed: 'Y',
      isMarketingAgreed: 'N',
    });
  });

  it('"아니오" 를 고르면 남아 있던 상세 값은 보내지 않는다', () => {
    const request = toSignupRequest({
      ...VALID_VALUES,
      isDrinker: 'N',
      drinkingAmount: '3',
      drinkingType: '소주',
    });
    expect(request).toMatchObject({ drinkingAmount: null, drinkingType: null });
  });

  it('비운 학교 칸은 null, 같은 관심사는 한 번만 보낸다', () => {
    const request = toSignupRequest({
      ...VALID_VALUES,
      highSchool: '',
      hobbies: ['TRAVEL', 'TRAVEL', 'MOVIE'],
    });
    expect(request).toMatchObject({ highSchool: null, hobbies: ['TRAVEL', 'MOVIE'] });
  });

  it('흡연을 "예" 로 고르고 양을 비우면 null 로 보낸다', () => {
    const request = toSignupRequest({ ...VALID_VALUES, isSmoker: 'Y', smokeType: '전자담배' });
    expect(request).toMatchObject({ isSmoker: 'Y', smokingAmount: null, smokeType: '전자담배' });
  });
});
