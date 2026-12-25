import { getStatusFromCode } from './errorCodes';

describe('errorCodes', () => {
  it('getStatusFromCode', () => {
    expect(getStatusFromCode('SYSTEM-404-04')).toBe(404);
    expect(getStatusFromCode('WRONG')).toBeNull();
  });
});
