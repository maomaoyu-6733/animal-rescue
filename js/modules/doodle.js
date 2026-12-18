/* =========================================================
   简笔画装饰层 · 误区排雷页脚本（myths.html）
   ---------------------------------------------------------
   只做三件事，不改题目与答题逻辑（那在 js/modules/myths.js）：
   1. 开屏显示整层简笔画；进入答题（#intro 隐藏）后整层淡出，不挡题目。
   2. 答题区小猫狗插画 #dlQuizArt：未作答时跟在「对 / 错」按钮下面，
      作答后答案框出现就隐藏，下一题答案框收起再出现。
   3. 爪印自动跳过文字：与标题「误区排雷」或按钮「开始判断」的矩形相交的
      爪印整只隐藏（窗口缩放时重算），保证中间有字的地方没有爪印压着。

   装饰层本身在各页 <div class="dl">，样式在 css/layout.css（.dl 段）。
   ========================================================= */

(function () {
  'use strict';

  var art = document.getElementById('dlQuizArt');
  var actions = document.getElementById('quiz-actions');
  var fb = document.getElementById('quiz-feedback');
  var dl = document.querySelector('.dl');

  /* 爪印跳过文字：与标题 / 开始按钮矩形相交（外扩 24px）就整只隐藏 */
  function skipText() {
    if (!dl) return;
    var texts = [document.getElementById('page-title'), document.getElementById('quiz-start')]
      .filter(function (e) { return e && e.offsetParent; })
      .map(function (e) { return e.getBoundingClientRect(); });
    var pads = dl.querySelectorAll('img[src*="paw-light"]');
    pads.forEach(function (im) {
      var r = im.getBoundingClientRect();
      var pad = 24;
      var hit = texts.some(function (t) {
        return !(r.right < t.left - pad || r.left > t.right + pad ||
                 r.bottom < t.top - pad || r.top > t.bottom + pad);
      });
      im.style.display = hit ? 'none' : 'block';
    });
  }

  /* 同步各部分显隐：答题区插画随答案框显隐，装饰层随开屏显隐 */
  function sync() {
    if (!art || !actions || !fb) return;
    if (fb.hidden) {
      actions.parentNode.insertBefore(art, actions.nextSibling);
      art.style.display = 'block';
    } else {
      art.style.display = 'none';
    }
    var intro = document.getElementById('intro');
    if (dl) dl.style.opacity = intro && intro.hidden ? '0' : '1';
    skipText();
  }

  /* 监听 hidden 属性变化（题库引擎切换显隐时触发） */
  if (window.MutationObserver) {
    var mo = new MutationObserver(sync);
    ['quiz-feedback', 'intro', 'quiz'].forEach(function (id) {
      var n = document.getElementById(id);
      if (n) mo.observe(n, { attributes: true, attributeFilter: ['hidden'] });
    });
  }
  sync();
  window.addEventListener('load', sync);
  window.addEventListener('resize', skipText);
})();
