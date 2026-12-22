/**
 * 기본 가짜 API (MSW)
 *
 * MSW: 실제 서버 없이 네트워크 요청을 가로채 정해 둔 응답을 돌려준다 (Spring 의 WireMock 비유).
 * 테스트마다 다른 응답이 필요하면 테스트 안에서 `server.use(http.post(...))` 로 덮어쓴다.
 */
import { http, HttpResponse } from 'msw';
import { fail, ok, tokenInfo } from './fixtures';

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

  http.post(API('/api/auth/v1/signup'), () => HttpResponse.json(ok(null))),

  // ⚠️ nova-api에 아직 없는 임시 API (features/recovery/api/recoveryApi.ts)
  http.post(API('/api/auth/v1/member/public/find-email'), () =>
    HttpResponse.json(ok({ maskedEmail: 'ho*****@nova.com' })),
  ),
  http.post(API('/api/auth/v1/member/public/password-reset'), () => HttpResponse.json(ok(null))),

  // ⚠️ nova-api에 아직 없는 임시 API (features/profile/api/profileApi.ts)
  http.put(API('/api/auth/v1/member/me'), async ({ request }) => {
    const { body } = (await request.json()) as { body: { name: string } };
    return HttpResponse.json(ok({ name: body.name }));
  }),
];
