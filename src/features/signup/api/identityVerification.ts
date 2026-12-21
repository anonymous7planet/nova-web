/**
 * 본인인증 (휴대폰·PASS·NICE 등) 연동 자리
 *
 * nova-api 는 가입할 때 본인인증 결과인 **CI**(사람마다 하나인 고유 값)를 필수로 받는다.
 * 실제 본인인증 업체와 아직 연동하지 않았으므로 지금은 이렇게 동작한다.
 *
 * | 실행 환경                     | 결과                                   |
 * | ----------------------------- | -------------------------------------- |
 * | 개발 서버·테스트 (`env.isDev`) | 매번 다른 임시 CI 를 만든다 (`dev-ci-…`) |
 * | 운영 빌드                     | `IdentityVerificationError` 를 던진다   |
 *
 * 실제 업체를 연동할 때는 `verifyIdentity` 안쪽만 바꾸면 된다. (화면 코드는 그대로)
 * 보통 업체 인증 창을 열고 → 결과 토큰을 서버로 보내 → 서버가 CI 를 확인해 돌려주는 흐름이다.
 *
 * @example
 * const { ci } = await verifyIdentity();
 * setValue('ci', ci);
 */
import { env } from '@/shared/config/env';

export interface IdentityVerificationResult {
  /** 본인인증 CI 값 */
  ci: string;
}

/** 본인인증을 할 수 없을 때 (업체 미연동, 사용자가 창을 닫음 등) */
export class IdentityVerificationError extends Error {
  constructor(message = '본인인증이 아직 연동되지 않았습니다.') {
    super(message);
    this.name = 'IdentityVerificationError';
  }
}

/**
 * 본인인증을 하고 CI 값을 돌려준다.
 *
 * @throws {IdentityVerificationError} 운영 환경에서 업체가 연동되지 않았을 때
 */
export async function verifyIdentity(): Promise<IdentityVerificationResult> {
  if (env.isDev) {
    return { ci: `dev-ci-${crypto.randomUUID()}` };
  }
  throw new IdentityVerificationError();
}
