/**
 * axios 공통 클라이언트 (모든 API 요청은 이 인스턴스로 보낸다)
 *
 * 인터셉터: Spring 의 Filter 처럼 요청이 나가기 전·응답이 들어온 뒤 공통 작업을 한다.
 *
 * ## 요청 인터셉터
 * 공통 헤더(`headers.ts`)를 붙인다. 로그인 기능이 없어 `Authorization` 은 붙이지 않는다.
 *
 * ## 응답 인터셉터 (실패했을 때)
 * 1. `COMMON-429-00`(요청 과다) + GET 요청 → `Retry-After` 초만큼 기다린 뒤 1번 다시 보낸다 (10초 이하일 때만)
 * 2. 모든 오류는 {@link NovaApiError} 로 바꿔 던진다
 *
 * ⚠️ `COMMON-504-00`(서비스 응답 시간 초과)은 서버에서 처리됐을 수 있으므로 자동으로 다시 보내지 않는다.
 *
 * 화면 코드에서는 이 인스턴스 대신 `http.get/post/...`(`http.ts`)를 쓴다.
 */
import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { env } from '@/shared/config/env';
import { sleep } from '@/shared/utils/async';
import { ErrorCode } from './errorCodes';
import { buildCommonHeaders } from './headers';
import { NovaApiError } from './NovaApiError';

/** 요청마다 줄 수 있는 추가 옵션 */
declare module 'axios' {
  interface AxiosRequestConfig {
    /** 내부용: 이미 한 번 재시도한 요청인지 */
    _retried?: boolean;
  }
}

/** 429 자동 재시도를 허용하는 최대 대기 시간 (초) */
const MAX_AUTO_RETRY_AFTER_SECONDS = 10;

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeout,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  Object.entries(buildCommonHeaders()).forEach(([key, value]) => config.headers.set(key, value));
  // 파일 업로드(FormData)는 JSON 기본 헤더를 지운다.
  // 그대로 두면 axios 가 FormData 를 JSON 문자열로 바꿔 보내고, 지우면 브라우저가 multipart 경계(boundary)를 붙인다.
  if (config.data instanceof FormData) config.headers.delete('Content-Type');
  return config;
});

apiClient.interceptors.response.use(undefined, async (rawError: AxiosError) => {
  const error = NovaApiError.from(rawError);
  const config = rawError.config as InternalAxiosRequestConfig | undefined;

  // 요청 과다 → GET 만 잠시 뒤 1번 재시도
  if (
    error.code === ErrorCode.TOO_MANY_REQUESTS &&
    config &&
    !config._retried &&
    (config.method ?? 'get').toLowerCase() === 'get' &&
    error.retryAfter != null &&
    error.retryAfter <= MAX_AUTO_RETRY_AFTER_SECONDS
  ) {
    config._retried = true;
    await sleep(error.retryAfter * 1000);
    return apiClient.request(config);
  }

  throw error;
});
