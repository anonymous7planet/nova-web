/**
 * 기본 가짜 API (MSW)
 *
 * MSW: 실제 서버 없이 네트워크 요청을 가로채 정해 둔 응답을 돌려준다 (Spring 의 WireMock 비유).
 * 테스트마다 다른 응답이 필요하면 테스트 안에서 `server.use(http.post(...))` 로 덮어쓴다.
 */
import { http, HttpResponse } from 'msw';
import { ENUM_CODES, ENUM_CODES_EN, GROUP_CODES, localizeGroupCodes } from './codes';
import { fail, ok, tokenInfo } from './fixtures';
import { myInfo, PROFILE_IMAGES } from './member';

export const API = (path: string) => `http://localhost${path}`;

export const handlers = [
  http.post(API('/api/auth/v1/login'), async ({ request }) => {
    const { body } = (await request.json()) as { body: { email: string; password: string } };
    if (body.password !== 'password1!') {
      return HttpResponse.json(
        fail({ code: 'AUTH-400-03', message: '아이디 또는 비밀번호가 올바르지 않습니다.' }),
        { status: 400 },
      );
    }
    return HttpResponse.json(
      ok({ email: body.email, name: '홍길동', gender: 'M', tokenInfo: tokenInfo() }),
    );
  }),

  http.post(API('/api/auth/v1/token/refresh'), () =>
    HttpResponse.json(ok({ tokenInfo: tokenInfo('refreshed') })),
  ),

  http.post(API('/api/auth/v1/logout'), () => HttpResponse.json(ok(null))),

  http.post(API('/api/auth/v1/logout/all'), () => HttpResponse.json(ok(null))),

  // 가입 가능 여부 (features/signup). 기본은 모두 자리 있음
  http.get(API('/api/auth/v1/signup/availability'), () =>
    HttpResponse.json(
      ok({
        maleAvailable: true,
        femaleAvailable: true,
        otherAvailable: true,
        dailyAvailable: true,
      }),
    ),
  ),

  // 가입 이메일 인증 (features/signup). 테스트용 인증번호는 123456
  http.post(API('/api/auth/v1/signup/email/code'), () => HttpResponse.json(ok(null))),
  http.post(API('/api/auth/v1/signup/email/verify'), async ({ request }) => {
    const { body } = (await request.json()) as { body: { code: string } };
    return body.code === '123456'
      ? HttpResponse.json(ok({ emailVerificationToken: 'test-email-token' }))
      : HttpResponse.json(fail({ code: 'AUTH-400-04', message: '인증번호가 올바르지 않습니다.' }), {
          status: 400,
        });
  }),

  // 가입하면 바로 로그인된다 (응답 = 로그인 응답)
  http.post(API('/api/auth/v1/signup'), async ({ request }) => {
    const { body } = (await request.json()) as {
      body: { email: string; name: string; gender: string };
    };
    return HttpResponse.json(
      ok({ email: body.email, name: body.name, gender: body.gender, tokenInfo: tokenInfo() }),
    );
  }),

  // 내 정보 (features/profile)
  http.get(API('/api/auth/v1/members/me'), () => HttpResponse.json(ok(myInfo()))),
  http.put(API('/api/auth/v1/members/me/profile'), async ({ request }) => {
    const { body } = (await request.json()) as {
      body: Record<string, unknown> & { city: string; district: string };
    };
    const base = myInfo();
    return HttpResponse.json(
      ok({
        ...base,
        ...body,
        account: { ...base.account, city: body.city, district: body.district },
      }),
    );
  }),

  // 프로필 사진 (features/profile)
  http.get(API('/api/auth/v1/members/me/profile-images'), () =>
    HttpResponse.json(ok(PROFILE_IMAGES)),
  ),
  http.put(API('/api/auth/v1/members/me/profile-images'), () =>
    HttpResponse.json(ok(PROFILE_IMAGES)),
  ),
  http.get(API('/api/auth/v1/members/:uuid/profile-images/:file'), () =>
    HttpResponse.arrayBuffer(new Uint8Array([0xff, 0xd8, 0xff]).buffer, {
      headers: { 'Content-Type': 'image/jpeg' },
    }),
  ),

  // 계정 관리 (features/account)
  http.put(API('/api/auth/v1/members/me/password'), async ({ request }) => {
    const { body } = (await request.json()) as { body: { currentPassword: string } };
    if (body.currentPassword !== 'password1!') {
      return HttpResponse.json(
        fail({ code: 'AUTH-400-06', message: '현재 비밀번호가 일치하지 않습니다.' }),
        { status: 400 },
      );
    }
    return HttpResponse.json(
      ok({ email: 'hong@nova.com', name: '홍길동', gender: 'M', tokenInfo: tokenInfo('changed') }),
    );
  }),
  http.put(API('/api/auth/v1/members/me/agreements'), async ({ request }) => {
    const { body } = (await request.json()) as {
      body: { isLocationAgreed: string; isMarketingAgreed: string };
    };
    return HttpResponse.json(ok({ isTermsAgreed: 'Y', isPrivacyAgreed: 'Y', ...body }));
  }),
  http.post(API('/api/auth/v1/members/me/withdraw'), async ({ request }) => {
    const { body } = (await request.json()) as { body: { password: string } };
    if (body.password !== 'password1!') {
      return HttpResponse.json(
        fail({ code: 'AUTH-400-06', message: '현재 비밀번호가 일치하지 않습니다.' }),
        { status: 400 },
      );
    }
    return HttpResponse.json(ok(null));
  }),

  // 서버 코드 (shared/api/enumCodes.ts). 이름은 Accept-Language 언어로 준다
  http.get(API('/api/system/v1/codes/enums/:name'), ({ params, request }) => {
    const name = String(params.name);
    const english =
      request.headers.get('Accept-Language') === 'en' ? ENUM_CODES_EN[name] : undefined;
    const codes = english ?? ENUM_CODES[name];
    return codes
      ? HttpResponse.json(ok(codes))
      : HttpResponse.json(fail({ code: 'SYSTEM-404-01', message: '코드를 찾을 수 없습니다.' }), {
          status: 404,
        });
  }),

  // DB 공통 코드 그룹. 없는 그룹이면 서버처럼 빈 목록
  http.get(API('/api/system/v1/codes/groups/:group'), ({ params, request }) => {
    const lang = request.headers.get('Accept-Language') ?? 'ko';
    return HttpResponse.json(ok(localizeGroupCodes(GROUP_CODES[String(params.group)] ?? [], lang)));
  }),

  // 비밀번호 찾기 (features/recovery/api/recoveryApi.ts). 테스트용 인증번호는 123456
  http.post(API('/api/auth/v1/password/reset/code'), () => HttpResponse.json(ok(null))),
  http.post(API('/api/auth/v1/password/reset'), async ({ request }) => {
    const { body } = (await request.json()) as { body: { code: string } };
    return body.code === '123456'
      ? HttpResponse.json(ok(null))
      : HttpResponse.json(fail({ code: 'AUTH-400-04', message: '인증번호가 올바르지 않습니다.' }), {
          status: 400,
        });
  }),

  // ⚠️ nova-api에 아직 없는 임시 API (features/recovery/api/recoveryApi.ts)
  http.post(API('/api/auth/v1/members/find-email'), () =>
    HttpResponse.json(ok({ maskedEmail: 'ho*****@nova.com' })),
  ),
];
