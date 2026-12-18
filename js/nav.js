// 导航行为：当前页高亮 + 移动端菜单展开收起
// 7 个页面共用本文件，只处理状态，不生成任何结构。

(function () {
  'use strict';

  // ---------- 当前页高亮 ----------
  // 按文件名比对，7 页共用一套逻辑，不需要每页手写 is-current
  var here = location.pathname.split('/').pop() || 'index.html';
  var links = document.querySelectorAll('.cl-nav__link');

  for (var i = 0; i < links.length; i++) {
    if (links[i].getAttribute('href') === here) {
      links[i].classList.add('is-current');
      links[i].setAttribute('aria-current', 'page');
    }
  }

  // ---------- 移动端菜单 ----------
  var toggle = document.querySelector('.cl-nav-toggle');
  var nav = document.querySelector('#site-nav');
  if (!toggle || !nav) return;

  // 切换菜单开合，并同步 aria-expanded，供读屏软件识别
  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('is-nav-open', open);
  }

  function close() {
    setOpen(false);
  }

  toggle.addEventListener('click', function () {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  // 点击导航链接后收起菜单，避免跳转后菜单仍然遮挡内容
  nav.addEventListener('click', function (e) {
    if (e.target.closest('.cl-nav__link')) close();
  });

  // Esc 关闭，符合键盘用户的操作习惯
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
  });

  // 视口放大到桌面宽度时收起，防止状态残留
  var mq = window.matchMedia('(min-width: 960px)');
  var onChange = function (e) {
    if (e.matches) close();
  };
  if (mq.addEventListener) {
    mq.addEventListener('change', onChange);
  } else {
    mq.addListener(onChange);
  }
})();
