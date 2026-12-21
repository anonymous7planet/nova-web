import { IdentityVerificationError, verifyIdentity } from './identityVerification';

const mockEnv = vi.hoisted(() => ({ isDev: true }));
vi.mock('@/shared/config/env', () => ({ env: mockEnv }));

describe('verifyIdentity', () => {
  afterEach(() => {
    mockEnv.isDev = true;
  });

  it('개발 환경: 매번 다른 임시 CI 를 돌려준다', async () => {
    const first = await verifyIdentity();
    const second = await verifyIdentity();

    expect(first.ci).toMatch(/^dev-ci-/);
    expect(first.ci).not.toBe(second.ci);
  });

  it('운영 환경: 업체가 연동되지 않았으면 오류를 던진다', async () => {
    mockEnv.isDev = false;

    await expect(verifyIdentity()).rejects.toBeInstanceOf(IdentityVerificationError);
  });
});
