/**
 * 앱 아이콘 모양 맞추기 (scripts/generate-icons.mjs 에서 쓴다)
 *
 * 로고 SVG 의 **첫 번째 `<rect>` 를 바탕**으로 보고, 아이콘 종류에 맞게 고친다.
 *
 * @example
 * shapeSvg(svg, 'logo');      // 그대로
 * shapeSvg(svg, 'fullBleed'); // 바탕 모서리를 없애 가장자리까지 채움 (iPhone)
 * shapeSvg(svg, 'maskable');  // + 그림만 70% 로 줄임 (Android 가 원 모양으로 잘라도 보이게)
 */

/** maskable 그림 크기 비율 */
export const MASKABLE_SCALE = 0.7;

/** 모양에 맞게 SVG 를 고친다 (첫 번째 rect = 바탕) */
export function shapeSvg(svg, shape) {
  if (shape === 'logo') return svg;
  const rect = svg.match(/<rect\b[^>]*\/>/);
  if (!rect)
    throw new Error('favicon.svg 에 바탕 <rect> 가 없습니다. 첫 번째 <rect> 를 바탕으로 씁니다.');
  const background = rect[0].replace(/\srx="[^"]*"/, '').replace('<rect', '<rect rx="0"');
  let result = svg.replace(rect[0], background);
  if (shape === 'maskable') {
    const [, , width, height] = (svg.match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 512 512')
      .split(/[\s,]+/)
      .map(Number);
    const [cx, cy] = [width / 2, height / 2];
    const start = result.indexOf(background) + background.length;
    const end = result.lastIndexOf('</svg>');
    result =
      result.slice(0, start) +
      `<g transform="translate(${cx} ${cy}) scale(${MASKABLE_SCALE}) translate(${-cx} ${-cy})">` +
      result.slice(start, end) +
      '</g>' +
      result.slice(end);
  }
  return result;
}
