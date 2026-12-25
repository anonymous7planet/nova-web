/**
 * http·axios 클라이언트 통합 테스트 (MSW 가짜 서버 사용)
 *
 * 공통 헤더, 본문 감싸기, 응답 data 꺼내기, 오류 변환, 429 재시도를 검사한다.
 */
import type { InternalAxiosRequestConfig } from 'axios';
import { http as mock, HttpResponse } from 'msw';
import { API } from '@/test/msw/handlers';
import { fail, ok } from '@/test/msw/fixtures';
import { server } from '@/test/msw/server';
import { apiClient } from './client';
import { ErrorCode } from './errorCodes';
import { http } from './http';
import { NovaApiError } from './NovaApiError';

describe('http', () => {
  it('공통 헤더를 붙이고 응답의 data 만 돌려준다', async () => {
    let headers: Headers | undefined;
    server.use(
      mock.get(API('/api/test'), ({ request }) => {
        headers = request.headers;
        return HttpResponse.json(ok({ id: 1 }));
      }),
    );

    await expect(http.get<{ id: number }>('/api/test')).resolves.toEqual({ id: 1 });
    expect(headers?.get('X-Nova-Secret')).toBe('test-nova-secret');
    expect(headers?.get('X-Device-Type')).toBe('WEB');
    expect(headers?.get('X-Device-Id')).toMatch(/^[0-9a-f-]{36}$/);
    expect(headers?.get('Accept-Language')).toBe('ko');
    expect(headers?.get('Authorization')).toBeNull();
  });

  it('POST 본문을 { body } 로 감싸고, 쿼리의 빈 값은 뺀다', async () => {
    let received: unknown;
    let url: URL | undefined;
    server.use(
      mock.post(API('/api/test'), async ({ request }) => {
        received = await request.json();
        url = new URL(request.url);
        return HttpResponse.json(ok(null));
      }),
    );

    await http.post('/api/test', { name: 'nova' }, { params: { page: 1, q: '' } });
    expect(received).toEqual({ body: { name: 'nova' } });
    expect(url?.search).toBe('?page=1');
  });

  it('실패 응답은 NovaApiError 로 바꿔 던진다', async () => {
    server.use(
      mock.get(API('/api/test'), () =>
        HttpResponse.json(
          fail({
            code: 'COMMON-400-01',
            message: '입력값 오류',
            displayType: 'ALERT',
            violations: [{ field: 'email', message: '형식 오류' }],
          }),
          { status: 400 },
        ),
      ),
    );

    const error = await http.get('/api/test').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(NovaApiError);
    expect(error).toMatchObject({
      status: 400,
      code: 'COMMON-400-01',
      message: '입력값 오류',
      displayType: 'ALERT',
      traceId: 'test-trace-id',
      hasViolations: true,
    });
  });

  it('네트워크 오류는 CLIENT 코드와 번역 문구로 바뀐다', async () => {
    server.use(mock.get(API('/api/test'), () => HttpResponse.error()));
    const error = (await http.get('/api/test').catch((e: unknown) => e)) as NovaApiError;
    expect(error.code).toBe(ErrorCode.NETWORK_ERROR);
    expect(error.message).toBe('네트워크 연결을 확인해 주세요.');
  });

  it('401 응답은 다시 보내지 않고 그대로 오류로 던진다', async () => {
    let count = 0;
    server.use(
      mock.get(API('/api/test'), () => {
        count++;
        return HttpResponse.json(fail({ code: 'GATEWAY-401-03' }), { status: 401 });
      }),
    );
    await expect(http.get('/api/test')).rejects.toMatchObject({ code: 'GATEWAY-401-03' });
    expect(count).toBe(1);
  });

  it('429 + GET: Retry-After 초만큼 기다렸다가 1번 다시 보낸다', async () => {
    let count = 0;
    server.use(
      mock.get(API('/api/list'), () => {
        count++;
        return count === 1
          ? HttpResponse.json(fail({ code: 'COMMON-429-00' }), {
              status: 429,
              headers: { 'Retry-After': '0' },
            })
          : HttpResponse.json(ok([1]));
      }),
    );
    await expect(http.get('/api/list')).resolves.toEqual([1]);
    expect(count).toBe(2);
  });

  it('429 + POST: 자동으로 다시 보내지 않는다', async () => {
    let count = 0;
    server.use(
      mock.post(API('/api/save'), () => {
        count++;
        return HttpResponse.json(fail({ code: 'COMMON-429-00' }), {
          status: 429,
          headers: { 'Retry-After': '0' },
        });
      }),
    );
    await expect(http.post('/api/save', {})).rejects.toMatchObject({ code: 'COMMON-429-00' });
    expect(count).toBe(1);
  });
});

describe('http 파일 업로드 (FormData)', () => {
  // 네트워크로 보내기 직전의 요청을 본다 (어댑터 교체).
  // MSW 는 Node 24 + jsdom 에서 jsdom 의 FormData 본문을 읽지 못해서 쓰지 않는다.
  const originalAdapter = apiClient.defaults.adapter;
  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it('FormData 는 { body } 로 감싸지 않고, JSON 헤더 없이 그대로 보낸다', async () => {
    let sent: InternalAxiosRequestConfig | undefined;
    apiClient.defaults.adapter = async (config) => {
      sent = config;
      return { data: ok(null), status: 200, statusText: 'OK', headers: {}, config };
    };
    const form = new FormData();
    form.append('files', new File(['a'], 'a.jpg', { type: 'image/jpeg' }));
    form.append('files', new File(['b'], 'b.jpg', { type: 'image/jpeg' }));

    await http.put('/api/test/upload', form);

    // JSON 헤더가 남으면 axios 가 FormData 를 JSON 글자로 바꿔 버린다.
    // (브라우저에서는 XHR 어댑터가 Content-Type 을 지우고 multipart 경계를 붙인다)
    expect(String(sent?.headers.getContentType() ?? '')).not.toMatch(/json/);
    expect(sent?.data).toBeInstanceOf(FormData);
    expect((sent!.data as FormData).getAll('files')).toHaveLength(2);
  });
});
