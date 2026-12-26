import { render } from './prerender';

describe('프리렌더', () => {
  it('JS 없이 읽을 수 있게 상단 바·제목·본문이 들어 있는 HTML 을 만든다', async () => {
    const html = await render();
    expect(html).toContain('<header');
    expect(html).toContain('믿을 수 있는 만남을 준비합니다');
    expect(html).toContain('아무나 볼 수 없는 프로필');
  });

  it('만남 방식과 앱 소개도 화면별 내용을 만든다', async () => {
    expect(await render('/how')).toContain('안심하고 만나도록');
    expect(await render('/app')).toContain('설치는 출시 후에 할 수 있습니다');
  });
});
