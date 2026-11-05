(function () {
  'use strict';
  var root = document.documentElement;
  // 标记 JS 可用：style.css 依赖 html.js 显示主题按钮等增强控件（无脚本时隐藏，避免死按钮）
  root.classList.add('js');
  var system = window.matchMedia('(prefers-color-scheme: dark)');
  function savedTheme() {
    try { return localStorage.getItem('harness-theme'); } catch (_) { return null; }
  }
  function apply(mode) {
    root.dataset.theme = mode;
    var button = document.getElementById('theme-toggle');
    if (!button) return;
    var dark = mode === 'dark';
    var paths = dark
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'
      : '<path d="M20.5 13.2A8.7 8.7 0 0 1 10.8 3.5a8.7 8.7 0 1 0 9.7 9.7Z"/>';
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + paths + '</svg>';
    button.setAttribute('aria-label', dark ? '切换到浅色模式' : '切换到深色模式');
    button.setAttribute('aria-pressed', String(dark));
    button.title = button.getAttribute('aria-label');
  }
  var saved = savedTheme();
  apply(saved === 'dark' || saved === 'light' ? saved : system.matches ? 'dark' : 'light');
  document.addEventListener('DOMContentLoaded', function () {
    apply(root.dataset.theme);
    document.getElementById('theme-toggle').addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('harness-theme', next); } catch (_) { /* 隐私模式仍可切换。 */ }
      apply(next);
    });
  });
  system.addEventListener('change', function () {
    if (!savedTheme()) apply(system.matches ? 'dark' : 'light');
  });
  window.addEventListener('storage', function (event) {
    if (event.key === 'harness-theme') {
      var mode = savedTheme();
      apply(mode === 'dark' || mode === 'light' ? mode : system.matches ? 'dark' : 'light');
    }
  });
})();

