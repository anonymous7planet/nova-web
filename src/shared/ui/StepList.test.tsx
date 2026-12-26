import { render, screen } from '@testing-library/react';
import { StepList } from './StepList';

it('가로 배치를 고를 수 있다', () => {
  render(
    <StepList direction="horizontal" steps={[{ title: '가입', description: '가입합니다.' }]} />,
  );
  expect(screen.getByRole('list')).toHaveClass('md:grid-cols-3');
});

it('순서대로 번호와 제목·설명을 보여 준다', () => {
  render(
    <StepList
      steps={[
        { title: '가입', description: '가입합니다.' },
        { title: '대화', description: '대화합니다.' },
      ]}
    />,
  );
  const items = screen.getAllByRole('listitem');
  expect(items).toHaveLength(2);
  expect(items[0]).toHaveTextContent('1가입가입합니다.');
  expect(items[1]).toHaveTextContent('2대화');
});

it('badge 를 주면 제목 옆에 표시한다', () => {
  render(<StepList steps={[{ title: '모임', description: '설명', badge: '준비 중' }]} />);
  expect(screen.getByRole('heading')).toHaveTextContent('모임준비 중');
});
