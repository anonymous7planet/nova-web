import pkg from '../../../package.json' with { type: 'json' };
import { STORAGE_PREFIX } from './storage';

describe('STORAGE_PREFIX', () => {
  it('package.json 의 name 으로 만든다 (이름을 바꾸면 저장 키 앞머리도 바뀐다)', () => {
    expect(STORAGE_PREFIX).toBe(`${pkg.name}:`);
  });
});
