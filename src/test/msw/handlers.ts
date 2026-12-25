/**
 * 기본 가짜 API (MSW)
 *
 * MSW: 실제 서버 없이 네트워크 요청을 가로채 정해 둔 응답을 돌려준다 (Spring 의 WireMock 비유).
 * 테스트마다 다른 응답이 필요하면 테스트 안에서 `server.use(http.post(...))` 로 덮어쓴다.
 */
import { http, HttpResponse } from 'msw';
import { ENUM_CODES, ENUM_CODES_EN, GROUP_CODES, localizeGroupCodes } from './codes';
import { fail, ok } from './fixtures';
import { FAQS, NOTICE_DETAIL, NOTICES } from './site';

export const API = (path: string) => `http://localhost${path}`;

export const handlers = [
  // 공지·팝업·FAQ
  http.get(API('/api/system/v1/notices'), ({ request }) => {
    const page = Number(new URL(request.url).searchParams.get('page') ?? 0);
    return HttpResponse.json(
      ok({ content: NOTICES, page, size: 10, totalElements: 12, totalPages: 2 }),
    );
  }),
  http.get(API('/api/system/v1/notices/:id'), ({ params }) =>
    params.id === String(NOTICE_DETAIL.noticeId)
      ? HttpResponse.json(ok(NOTICE_DETAIL))
      : HttpResponse.json(fail({ code: 'SYSTEM-404-04' }), { status: 404 }),
  ),
  http.get(API('/api/system/v1/displays'), () =>
    HttpResponse.json(ok({ popups: [], banners: [] })),
  ),
  http.get(API('/api/system/v1/faqs'), () => HttpResponse.json(ok(FAQS))),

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
];
