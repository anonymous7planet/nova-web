import { isGenderAvailable, signupClosedReason } from './availability';
import type { SignupAvailability } from './types';

const ALL_OPEN: SignupAvailability = {
  maleAvailable: true,
  femaleAvailable: true,
  otherAvailable: true,
  dailyAvailable: true,
};

describe('signupClosedReason', () => {
  it('자리가 있으면 null, 정보가 없어도 null (막지 않음)', () => {
    expect(signupClosedReason(ALL_OPEN)).toBeNull();
    expect(signupClosedReason(undefined)).toBeNull();
  });

  it('오늘 자리가 없으면 성별과 관계없이 daily', () => {
    expect(signupClosedReason({ ...ALL_OPEN, dailyAvailable: false })).toBe('daily');
  });

  it('모든 성별이 차면 quota, 한 성별이라도 자리가 있으면 null', () => {
    const closed = { ...ALL_OPEN, maleAvailable: false, femaleAvailable: false };
    expect(signupClosedReason({ ...closed, otherAvailable: false })).toBe('quota');
    expect(signupClosedReason(closed)).toBeNull();
  });
});

describe('isGenderAvailable', () => {
  it('성별 코드(M·F·O)마다 응답 항목을 본다', () => {
    const availability = { ...ALL_OPEN, femaleAvailable: false };
    expect(isGenderAvailable(availability, 'M')).toBe(true);
    expect(isGenderAvailable(availability, 'F')).toBe(false);
    expect(isGenderAvailable(availability, 'O')).toBe(true);
  });

  it('정보가 없거나 모르는 값이면 막지 않는다', () => {
    expect(isGenderAvailable(undefined, 'F')).toBe(true);
    expect(isGenderAvailable(ALL_OPEN, 'X')).toBe(true);
  });
});
