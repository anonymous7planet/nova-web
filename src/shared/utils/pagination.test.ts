import { ELLIPSIS, getPageItems } from './pagination';

const E = ELLIPSIS;

describe('getPageItems (0부터 센 페이지 번호)', () => {
  it.each([
    [0, 0, []],
    [0, 1, [0]],
    [1, 3, [0, 1, 2]],
    [3, 7, [0, 1, 2, 3, 4, 5, 6]],
  ])('page %i / 전체 %i → 모두 보여 준다', (page, total, expected) => {
    expect(getPageItems(page, total)).toEqual(expected);
  });

  it.each([
    [0, [0, 1, 2, 3, 4, E, 19]],
    [3, [0, 1, 2, 3, 4, E, 19]],
    [4, [0, E, 3, 4, 5, E, 19]],
    [10, [0, E, 9, 10, 11, E, 19]],
    [15, [0, E, 14, 15, 16, E, 19]],
    [16, [0, E, 15, 16, 17, 18, 19]],
    [19, [0, E, 15, 16, 17, 18, 19]],
  ])('page %i / 전체 20 → 첫·끝은 늘 보이고 개수는 7개로 같다', (page, expected) => {
    expect(getPageItems(page, 20)).toEqual(expected);
  });

  it('siblings 로 양옆 개수를 바꾼다', () => {
    expect(getPageItems(10, 30, 2)).toEqual([0, E, 8, 9, 10, 11, 12, E, 29]);
  });
});
