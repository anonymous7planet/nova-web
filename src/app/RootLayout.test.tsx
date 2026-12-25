import { render, screen } from '@testing-library/react';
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

  it('아래쪽에서 언어를 바꿀 수 있다', async () => {
    renderHome();
    const select = await screen.findByRole('combobox', { name: /언어/ });
    await userEvent.setup().selectOptions(select, 'en');
    expect(await screen.findByRole('combobox', { name: /Language/ })).toHaveValue('en');
  });
});
