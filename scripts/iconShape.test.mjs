import { MASKABLE_SCALE, shapeSvg } from './iconShape.mjs';

const SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="red"/><path d="M0 0"/></svg>';

describe('shapeSvg', () => {
  it('logo 는 그대로 둔다', () => {
    expect(shapeSvg(SVG, 'logo')).toBe(SVG);
  });

  it('fullBleed 는 바탕(첫 rect)의 둥근 모서리만 없앤다', () => {
    const result = shapeSvg(SVG, 'fullBleed');
    expect(result).toContain('<rect rx="0" width="512" height="512" fill="red"/>');
    expect(result).not.toContain('rx="112"');
    expect(result).toContain('<path d="M0 0"/>');
  });

  it('maskable 은 바탕을 채우고 그림만 가운데 기준으로 줄인다', () => {
    const result = shapeSvg(SVG, 'maskable');
    expect(result).toContain(
      `<g transform="translate(256 256) scale(${MASKABLE_SCALE}) translate(-256 -256)"><path d="M0 0"/></g></svg>`,
    );
  });

  it('바탕 rect 가 없으면 알려 준다', () => {
    expect(() => shapeSvg('<svg viewBox="0 0 10 10"><path d="M0 0"/></svg>', 'maskable')).toThrow(
      /바탕 <rect>/,
    );
  });
});
