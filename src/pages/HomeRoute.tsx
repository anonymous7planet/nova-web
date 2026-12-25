/**
 * `/` 화면: 팝업·배너 + 소개 페이지.
 * 팝업·배너는 서버에서 받으므로 프리렌더(`HomePage` 만 그림)와 나눠 둔다.
 */
import { HomeDisplays } from '@/features/display';
import HomePage from './HomePage';

export default function HomeRoute() {
  return (
    <>
      <HomeDisplays />
      <HomePage />
    </>
  );
}
