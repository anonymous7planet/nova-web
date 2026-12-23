/**
 * 서버 코드 조회 (nova-api system 서비스 `CodeController`)
 *
 * | 이름 | 메서드·주소 | 인증 |
 * |---|---|---|
 * | fetchEnumCodes | GET /api/system/v1/codes/enums/{이름} | 불필요 (가입 화면에서도 씀) |
 *
 * 코드 이름은 서버 enum 이름에서 `Code` 를 빼고 첫 글자를 소문자로 쓴다.
 * 예: `BodyTypeCode` → `bodyType`, `HobbyCode` → `hobby`
 *
 * 표시 이름(`desc`, `codeName`)은 서버가 **요청 언어**(`Accept-Language`, 공통 클라이언트가 자동으로 붙임)로 준다.
 * 그래서 화면 언어를 바꾸면 다시 받아야 한다 (`useEnumCodes` 가 알아서 한다).
 *
 * @example
 * const { title, codes } = await fetchEnumCodes('bodyType');
 * codes[0]; // { name: 'SLIM', code: 'SLIM', desc: '마른' }
 */
import { http } from './http';

/** 서버 코드 한 개 (`CodeResponse.EnumCode`) */
export interface EnumCode<T = string> {
  /** enum 상수 이름 (예: MALE) */
  name: string;
  /** 요청·응답에 쓰는 값 (예: M) */
  code: T;
  /** 화면에 보여 줄 이름 (요청 언어) */
  desc: string;
}

/** 서버 코드 한 종류 (`CodeResponse.EnumCodeResponse`) */
export interface EnumCodeGroup<T = string> {
  /** 코드 종류 이름 (예: 성별) */
  title: string;
  codes: EnumCode<T>[];
}

export const CODE_API = {
  ENUM: (enumName: string) => `/api/system/v1/codes/enums/${encodeURIComponent(enumName)}`,
} as const;

/** 서버 코드 한 종류를 받는다 */
export function fetchEnumCodes<T = string>(enumName: string): Promise<EnumCodeGroup<T>> {
  return http.get<EnumCodeGroup<T>>(CODE_API.ENUM(enumName), { skipAuth: true });
}
