/* 分诊台四板块切换（组件级）
 *
 * 只负责「显示哪一段」，不碰业务数据。
 * 甲的判断助手改 owner / caseId 时，调用这里的 show(stage) 即可同步界面。
 *
 * 依赖结构：.cl-tab[aria-controls="stage-sX"] + #stage-sX
 * 无障碍：按钮用 aria-pressed 表达选中，不是 role="tab"，
 *         所以不需要实现完整的 tabs 键盘模型；方向键切换是额外便利。
 */
(function () {
  'use strict';

  var tabList = document.querySelectorAll('.cl-tab');
  if (!tabList.length) {
    return;
  }

  var tabs = Array.prototype.slice.call(tabList);

  function panelOf(tab) {
    var id = tab.getAttribute('aria-controls');
    return id ? document.getElementById(id) : null;
  }

  // 切换到指定标签；focusTab 为 true 时把焦点留在标签上（键盘操作）
  function activate(tab, focusTab) {
    tabs.forEach(function (item) {
      var isOn = item === tab;
      item.classList.toggle('is-active', isOn);
      item.setAttribute('aria-pressed', isOn ? 'true' : 'false');

      var panel = panelOf(item);
      if (panel) {
        panel.hidden = !isOn;
      }
    });

    if (focusTab) {
      tab.focus();
    }
  }

  // 给外部用的入口：show('s2')，供甲的判断助手在算完结论后跳段
  function show(stage) {
    var target = document.querySelector('.cl-tab[data-target="' + stage + '"]');
    if (target) {
      activate(target, false);
    }
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      activate(tab, false);
    });

    // 方向键在四个标签之间移动，Home / End 跳首尾
    tab.addEventListener('keydown', function (event) {
      var next = null;

      if (event.key === 'ArrowRight') {
        next = tabs[(index + 1) % tabs.length];
      } else if (event.key === 'ArrowLeft') {
        next = tabs[(index - 1 + tabs.length) % tabs.length];
      } else if (event.key === 'Home') {
        next = tabs[0];
      } else if (event.key === 'End') {
        next = tabs[tabs.length - 1];
      }

      if (next) {
        event.preventDefault();
        activate(next, true);
      }
    });
  });

  // 供其他脚本调用：window.clTabs.show('s3')
  window.clTabs = { show: show };
})();
