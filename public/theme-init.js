// 첫 화면 깜빡임 방지: 앱(JS 묶음)이 뜨기 전에 저장된 테마를 먼저 적용한다.
// 키·형식은 src/shared/theme/themeStore.ts 와 같아야 한다 (zustand persist: { state: { mode } })
// 키 앞머리(앱 ID)는 index.html 의 data-storage-prefix 로 받는다 (package.json name, vite.config.ts 가 넣는다)
(function () {
  try {
    var script = document.currentScript;
    var prefix = (script && script.getAttribute('data-storage-prefix')) || 'app:';
    var saved = JSON.parse(localStorage.getItem(prefix + 'settings.theme') || 'null');
    var mode = saved && saved.state && saved.state.mode;
    var dark =
      mode === 'dark' ||
      (mode !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  } catch {
    // 저장소를 못 읽으면 밝은 테마로 둔다
  }
})();
