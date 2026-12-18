/* 源头管理页交互 · source.html
 * 职责：① 点术语色块切右侧解释；② 点红线条目切换「已注意」标记。
 * 都只改 class / data-active / aria，不写内联样式。
 */
(function () {
  'use strict';

  var btns = document.querySelectorAll('.cl-term');
  var panels = document.querySelectorAll('.cl-term-panel');
  var wrap = document.querySelector('.cl-term-panels');
  if (!btns.length || !panels.length) return;

  btns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var idx = btn.dataset.term;
      btns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      panels.forEach(function (p) {
        p.classList.toggle('is-active', p.dataset.panel === idx);
      });
      if (wrap) wrap.dataset.active = idx;
    });
  });

  // 红线条目：点一下标记「已注意」，再点取消（支持键盘回车 / 空格）
  document.querySelectorAll('.cl-redlines .cl-note').forEach(function (note) {
    note.setAttribute('role', 'button');
    note.setAttribute('tabindex', '0');
    note.setAttribute('aria-pressed', 'false');
    function toggle() {
      var on = note.classList.toggle('is-marked');
      note.setAttribute('aria-pressed', String(on));
    }
    note.addEventListener('click', toggle);
    note.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });
})();
