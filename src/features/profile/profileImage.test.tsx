import { screen, waitFor } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { API } from '@/test/msw/handlers';
import { ok } from '@/test/msw/fixtures';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import { ProfileImageUploader } from './components/ProfileImageUploader';
import { moveToFront, PROFILE_IMAGE_RULE, validateProfileImages } from './model/profileImage';

const jpg = (name: string, size = 10) =>
  new File([new Uint8Array(size)], name, { type: 'image/jpeg' });

// jsdom 에는 미리보기 주소 만들기가 없어서 가짜로 둔다
beforeAll(() => {
  URL.createObjectURL = vi.fn((file: Blob) => `blob:${(file as File).name}`);
  URL.revokeObjectURL = vi.fn();
});

describe('validateProfileImages', () => {
  it('3~5장의 JPEG·PNG 는 통과', () => {
    expect(validateProfileImages([jpg('1'), jpg('2'), jpg('3')])).toBeNull();
  });

  it('개수가 맞지 않으면 count', () => {
    expect(validateProfileImages([jpg('1'), jpg('2')])).toBe('count');
    expect(validateProfileImages(Array.from({ length: 6 }, (_, i) => jpg(String(i))))).toBe(
      'count',
    );
  });

  it('JPEG·PNG 가 아니면 type', () => {
    const gif = new File(['g'], 'a.gif', { type: 'image/gif' });
    expect(validateProfileImages([gif, jpg('2'), jpg('3')])).toBe('type');
  });

  it('10MB 를 넘으면 size', () => {
    const big = jpg('big', PROFILE_IMAGE_RULE.maxBytes + 1);
    expect(validateProfileImages([big, jpg('2'), jpg('3')])).toBe('size');
  });
});

describe('moveToFront', () => {
  it('고른 항목을 맨 앞으로, 나머지 순서는 유지', () => {
    expect(moveToFront(['a', 'b', 'c'], 2)).toEqual(['c', 'a', 'b']);
    expect(moveToFront(['a', 'b'], 0)).toEqual(['a', 'b']);
  });
});

describe('ProfileImageUploader', () => {
  const fileInput = () => document.querySelector<HTMLInputElement>('input[type="file"]')!;

  it('2장만 고르면 개수 오류를 보여 주고 올리지 않는다', async () => {
    const onUploaded = vi.fn();
    const { user } = renderWithProviders(<ProfileImageUploader onUploaded={onUploaded} />);

    await user.upload(fileInput(), [jpg('a.jpg'), jpg('b.jpg')]);
    await user.click(screen.getByRole('button', { name: '사진 2장 올리기' }));

    expect(screen.getByRole('alert')).toHaveTextContent('사진을 3~5장 골라 주세요.');
    expect(onUploaded).not.toHaveBeenCalled();
  });

  it('"대표로" 를 누른 사진이 첫 장으로 올라가고, 그 순서대로 보낸다', async () => {
    let names: string[] = [];
    server.use(
      mock.put(API('/api/auth/v1/members/me/profile-images'), async ({ request }) => {
        names = (await request.formData()).getAll('files').map((file) => (file as File).name);
        return HttpResponse.json(ok(null));
      }),
    );
    const onUploaded = vi.fn();
    const { user } = renderWithProviders(<ProfileImageUploader onUploaded={onUploaded} />);

    await user.upload(fileInput(), [jpg('a.jpg'), jpg('b.jpg'), jpg('c.jpg')]);
    expect(screen.getAllByRole('img')).toHaveLength(3);
    await user.click(screen.getByRole('button', { name: '사진 3을 대표 사진으로' }));
    await user.click(screen.getByRole('button', { name: '사진 3장 올리기' }));

    await waitFor(() => expect(onUploaded).toHaveBeenCalled());
    expect(names).toEqual(['c.jpg', 'a.jpg', 'b.jpg']);
  });

  it('5장을 고르면 추가 버튼이 사라지고, 삭제하면 다시 보인다', async () => {
    const { user } = renderWithProviders(<ProfileImageUploader />);
    await user.upload(
      fileInput(),
      ['1', '2', '3', '4', '5'].map((n) => jpg(`${n}.jpg`)),
    );
    expect(screen.queryByText('사진 추가')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '사진 5 삭제' }));
    expect(screen.getByText('사진 추가')).toBeInTheDocument();
  });
});
