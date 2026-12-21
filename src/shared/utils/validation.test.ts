import { z } from 'zod';
import { isEmail, isMobilePhone, isStrongPassword, isUrl, rules } from './validation';

describe('validation 유틸', () => {
  it('isEmail', () => {
    expect(isEmail('user@nova.com')).toBe(true);
    expect(isEmail('user@nova')).toBe(false);
    expect(isEmail('user.nova.com')).toBe(false);
  });

  it('isMobilePhone', () => {
    expect(isMobilePhone('010-1234-5678')).toBe(true);
    expect(isMobilePhone('01012345678')).toBe(true);
    expect(isMobilePhone('02-123-4567')).toBe(false);
  });

  it('isStrongPassword: 영문·숫자·특수문자 8자 이상', () => {
    expect(isStrongPassword('abc12345!')).toBe(true);
    expect(isStrongPassword('abcdefgh')).toBe(false);
    expect(isStrongPassword('a1!')).toBe(false);
  });

  it('isUrl: http·https 만 허용', () => {
    expect(isUrl('https://nova.com')).toBe(true);
    expect(isUrl('javascript:alert(1)')).toBe(false);
    expect(isUrl('nova')).toBe(false);
  });

  it('rules: 오류 메시지로 번역 키를 돌려준다', () => {
    const schema = z.object({ email: rules.email(), name: rules.required() });
    const result = schema.safeParse({ email: 'wrong', name: '  ' });
    expect(result.success).toBe(false);
    const messages = result.error?.issues.map((i) => `${i.path.join('.')}:${i.message}`);
    expect(messages).toEqual(['email:validation.email', 'name:validation.required']);
  });
});
