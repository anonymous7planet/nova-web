import { screen, waitFor, within } from '@testing-library/react';
import { Route, Routes, useLocation } from 'react-router';
import ExampleListPage from '@/pages/ExampleListPage';
import { renderWithProviders } from '@/test/render';
import { examplePostApi } from './api/examplePostApi';
import { EXAMPLE_POST_QUERY_DEFAULTS, type ExamplePostQuery } from './model/types';

const query = (changes: Partial<ExamplePostQuery> = {}) => ({
  ...EXAMPLE_POST_QUERY_DEFAULTS,
  ...changes,
});

describe('examplePostApi (가짜 서버)', () => {
  it('nova-api 페이지 응답 모양으로 10건씩 준다', async () => {
    const page = await examplePostApi.fetchExamplePosts(query());
    expect(page).toMatchObject({ page: 0, size: 10, totalElements: 57, totalPages: 6 });
    expect(page.content).toHaveLength(10);
  });

  it('제목 검색·분류 필터를 함께 적용한다', async () => {
    const page = await examplePostApi.fetchExamplePosts(
      query({ keyword: '이벤트', category: 'NOTICE', size: 100 }),
    );
    expect(page.totalElements).toBeGreaterThan(0);
    for (const post of page.content) {
      expect(post.title).toContain('이벤트');
      expect(post.category).toBe('NOTICE');
    }
  });

  it('정렬: 조회수 많은 순, 제목 순', async () => {
    const byViews = await examplePostApi.fetchExamplePosts(
      query({ sort: 'views,desc', size: 100 }),
    );
    const views = byViews.content.map((p) => p.views);
    expect(views).toEqual(views.toSorted((a, b) => b - a));

    const byTitle = await examplePostApi.fetchExamplePosts(query({ sort: 'title,asc', size: 100 }));
    const titles = byTitle.content.map((p) => p.title);
    expect(titles).toEqual(titles.toSorted((a, b) => a.localeCompare(b)));
  });
});

/** 지금 주소를 화면에 보여 주는 도우미 (주소에 조건이 담기는지 확인용) */
function CurrentSearch() {
  return <output data-testid="search">{useLocation().search}</output>;
}

function renderList(route = '/examples/list') {
  return renderWithProviders(
    <Routes>
      <Route
        path="/examples/list"
        element={
          <>
            <ExampleListPage />
            <CurrentSearch />
          </>
        }
      />
    </Routes>,
    { route },
  );
}

const rows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1);

describe('목록 화면 예제', () => {
  it('첫 페이지 10건과 전체 건수를 보여 준다', async () => {
    renderList();
    expect(await screen.findByText('총 57건')).toBeInTheDocument();
    expect(rows()).toHaveLength(10);
    expect(screen.getByRole('navigation', { name: /페이지/ })).toBeInTheDocument();
  });

  it('검색어를 입력하면 잠시 뒤 결과와 주소가 바뀐다', async () => {
    const { user } = renderList();
    await screen.findByText('총 57건');
    await user.type(screen.getByLabelText('검색'), '겨울');

    await waitFor(() => expect(screen.getByTestId('search')).toHaveTextContent('keyword='));
    await waitFor(() => expect(screen.queryByText('총 57건')).not.toBeInTheDocument());
    for (const row of rows()) expect(row).toHaveTextContent('겨울');
  });

  it('분류를 고르면 그 분류만 보이고, 조건 초기화로 돌아온다', async () => {
    const { user } = renderList('/examples/list?keyword=없는글');
    expect(await screen.findByText('조건에 맞는 글이 없습니다.')).toBeInTheDocument();
    expect(screen.getByLabelText('검색')).toHaveValue('없는글');

    await user.click(screen.getByRole('button', { name: '조건 초기화' }));
    expect(await screen.findByText('총 57건')).toBeInTheDocument();
    expect(screen.getByLabelText('검색')).toHaveValue('');

    await user.selectOptions(screen.getByLabelText('분류'), 'EVENT');
    await waitFor(() => expect(screen.getByTestId('search')).toHaveTextContent('category=EVENT'));
    await waitFor(() => {
      for (const row of rows()) expect(row).toHaveTextContent('이벤트');
    });
  });

  it('페이지 번호를 누르면 주소의 page 가 바뀐다', async () => {
    const { user } = renderList();
    await screen.findByText('총 57건');
    await user.click(screen.getByRole('button', { name: /2/ }));
    await waitFor(() => expect(screen.getByTestId('search')).toHaveTextContent('page=1'));
  });

  it('주소의 조건으로 시작하고, 없는 페이지면 마지막 페이지로 바꾼다', async () => {
    renderList('/examples/list?page=99');
    await waitFor(() => expect(screen.getByTestId('search')).toHaveTextContent('page=5'));
    await waitFor(() => expect(rows()).toHaveLength(7));
  });
});
