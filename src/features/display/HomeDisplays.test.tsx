import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { fail, ok } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import type { DisplayItem } from './api';
import { HomeDisplays } from './HomeDisplays';
import { hideToday, isHidden, toSafeLink } from './model';

const item = (displayId: number, extra: Partial<DisplayItem> = {}): DisplayItem => ({
  displayId,
  shape: 'CENTER_POPUP',
  title: `알림 ${displayId}`,
  content: '내용',
  buttonText: null,
  linkUrl: null,
  ...extra,
});

const respond = (popups: DisplayItem[], banners: DisplayItem[] = []) =>
  server.use(
    http.get(API('/api/system/v1/displays'), () => HttpResponse.json(ok({ popups, banners }))),
  );

describe('HomeDisplays', () => {
  it('팝업을 하나씩 최대 3개, 배너를 최대 2개 보여 준다', async () => {
    respond(
      [item(1), item(2), item(3), item(4)],
      [1, 2, 3].map((n) => item(10 + n, { shape: 'TOP_BANNER' })),
    );
    const { user } = renderWithProviders(<HomeDisplays />);
    for (const n of [1, 2, 3]) {
      expect(await screen.findByRole('dialog', { name: `알림 ${n}` })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: '닫기' }));
    }
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('알림 12')).toBeInTheDocument();
    expect(screen.queryByText('알림 13')).not.toBeInTheDocument();
  });

  it('"오늘 하루 보지 않기"를 누르면 저장하고 다음 팝업을 보여 준다', async () => {
    respond([item(1), item(2)]);
    const { user } = renderWithProviders(<HomeDisplays />);
    await user.click(await screen.findByRole('button', { name: '오늘 하루 보지 않기' }));
    expect(isHidden(1)).toBe(true);
    expect(screen.getByRole('dialog', { name: '알림 2' })).toBeInTheDocument();
  });

  it('버튼 문구와 안전한 주소가 있을 때만 버튼을 보여 준다', async () => {
    respond([item(1, { buttonText: '보기', linkUrl: 'javascript:alert(1)' })]);
    renderWithProviders(<HomeDisplays />);
    await screen.findByRole('dialog');
    expect(screen.queryByRole('link', { name: '보기' })).not.toBeInTheDocument();
  });

  it('긴 주소는 화면 밖으로 넘치지 않게 줄을 바꾼다', async () => {
    respond(
      [item(1, { content: 'https://example.com/popup' })],
      [item(2, { shape: 'TOP_BANNER', content: 'https://example.com/banner' })],
    );
    renderWithProviders(<HomeDisplays />);
    expect(await screen.findByText('https://example.com/banner')).toHaveClass('wrap-anywhere');
    expect(screen.getByText('https://example.com/popup')).toHaveClass('wrap-anywhere');
  });

  it('조회에 실패하면 아무것도 보이지 않는다', async () => {
    let called = false;
    server.use(
      http.get(API('/api/system/v1/displays'), () => {
        called = true;
        return HttpResponse.json(fail({ code: 'SYSTEM-400-01' }), { status: 400 });
      }),
    );
    const { container } = renderWithProviders(<HomeDisplays />);
    await vi.waitFor(() => expect(called).toBe(true));
    expect(container).toBeEmptyDOMElement();
  });

  it('숨김은 오늘 자정까지만', () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 25, 23, 0) });
    hideToday(7);
    expect(isHidden(7)).toBe(true);
    vi.setSystemTime(new Date(2026, 11, 26, 0, 1));
    expect(isHidden(7)).toBe(false);
    vi.useRealTimers();
  });

  it.each([
    ['/notices', true],
    ['https://example.com', false],
  ])('toSafeLink(%s)', (url, internal) => {
    expect(toSafeLink(url)).toEqual({ internal, url });
  });

  it.each(['//evil.com', '/\\evil.com', 'http://a.com', 'javascript:alert(1)', null])(
    'toSafeLink(%s) 는 막는다',
    (url) => {
      expect(toSafeLink(url)).toBeNull();
    },
  );
});
