import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { env } from '@/shared/config/env';
import { RootLayout } from './RootLayout';

function renderHome() {
  const router = createMemoryRouter([
    { element: <RootLayout />, children: [{ path: '/', element: <p>첫 화면</p> }] },
  ]);
  render(<RouterProvider router={router} />);
}

describe('RootLayout', () => {
  it('왼쪽 위에 로고와 앱 이름을 보여 주고, 누르면 홈으로 간다', async () => {
    renderHome();
    const home = await screen.findByRole('link', { name: env.appName });
    expect(home).toHaveAttribute('href', '/');
    expect(home.querySelector('img')).toHaveAttribute('src', '/favicon.svg');
  });

  it('≡ 버튼으로 메뉴를 펼치고, Esc 나 메뉴 선택으로 접는다', async () => {
    renderHome();
    const user = userEvent.setup();
    const button = await screen.findByRole('button', { name: '메뉴' });
    expect(button).toHaveAttribute('aria-expanded', 'false');

    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{Escape}');
    expect(button).toHaveAttribute('aria-expanded', 'false');

    await user.click(button);
    await user.click(screen.getByRole('link', { name: env.appName }));
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('아래쪽에도 메뉴가 있다', async () => {
    renderHome();
    const footer = await screen.findByRole('navigation', { name: '하단 메뉴' });
    expect(within(footer).getByRole('link', { name: '만남 방식' })).toHaveAttribute('href', '/how');
    expect(within(footer).getAllByRole('link')).toHaveLength(5);
  });

  it('아래쪽에서 언어를 바꿀 수 있다', async () => {
    renderHome();
    const select = await screen.findByRole('combobox', { name: /언어/ });
    await userEvent.setup().selectOptions(select, 'en');
    expect(await screen.findByRole('combobox', { name: /Language/ })).toHaveValue('en');
  });
});
