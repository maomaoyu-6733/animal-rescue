/* 判断助手（业务层）
 *
 * 职责：读按钮 → 改状态 → 调 window.clTabs.show() 跳段。
 * 四段之间切换交给 tabs.js；本文件只管 S2 两个物种分支、S3 十份清单的显隐。
 *
 * 状态字段（甲乙共用，勿改名）：
 *   stage  : 's0' | 's1' | 's2' | 's3'
 *   owner  : null | 'yes' | 'no' | 'unsure'
 *   animal : null | 'cat' | 'dog'
 *   caseId : null | 10 份清单之一
 */
(function () {
  'use strict';

  // tabs.js 没加载就不动，避免它初始化时把我们的显隐状态覆盖掉
  if (!window.clTabs) {
    return;
  }

  var state = {
    stage: 's0',
    owner: null,
    animal: null,
    caseId: null
  };

  // 优先级表：一只动物同时符合多种状态时，排在前面的优先。
  // 当前页面让用户自己选一种状态（单选），用不到裁决；
  // 此表按甲乙约定保留，将来若改成多选，就按这个顺序取第一个。
  var PRIORITY = {
    dog: ['rabies', 'dog_injured', 'dog_mother', 'dog_shelter'],
    cat: ['cat_injured', 'kitten', 'ear_tipped', 'cat_tnr']
  };

  var branches = document.querySelectorAll('.cl-branch');
  var cases = document.querySelectorAll('.cl-case');

  function hideAll(list) {
    Array.prototype.forEach.call(list, function (el) {
      el.hidden = true;
    });
  }

  // 跳到某一段：统一走 tabs.js，并把焦点移到该段，方便键盘和读屏用户
  function goStage(stage) {
    state.stage = stage;
    window.clTabs.show(stage);
    var panel = document.getElementById('stage-' + stage);
    if (panel) {
      panel.focus();
    }
  }

  // 显示某一份清单并跳到 S3
  function showCase(caseId) {
    state.caseId = caseId;
    hideAll(cases);
    var target = document.querySelector('.cl-case[data-case="' + caseId + '"]');
    if (target) {
      target.hidden = false;
    }
    goStage('s3');
  }

  // 显示 S2 里某个物种的分支
  function showBranch(animal) {
    state.animal = animal;
    hideAll(branches);
    var target = document.querySelector('.cl-branch[data-animal="' + animal + '"]');
    if (target) {
      target.hidden = false;
    }
  }

  // 重新判断时清空状态；keepOwner 为 true 时保留 owner（用于回到 S2）
  function reset(keepOwner) {
    if (!keepOwner) {
      state.owner = null;
    }
    state.animal = null;
    state.caseId = null;
    hideAll(branches);
    hideAll(cases);
  }

  // 事件委托：页面里所有带 data-* 钩子的按钮都在这里处理
  document.addEventListener('click', function (event) {
    var btn = event.target.closest ? event.target.closest('button') : null;
    if (!btn) {
      return;
    }

    // S0「下一步」
    var next = btn.getAttribute('data-next');
    if (next) {
      goStage(next);
      return;
    }

    // S1「明显有主 / 无法确定 / 似乎无主」
    var owner = btn.getAttribute('data-owner');
    if (owner) {
      if (owner === 'no') {
        state.owner = 'no';   // 先记下结论
        reset(true);          // 再清掉旧的物种和结论，保留 owner
        goStage('s2');
      } else {
        state.owner = owner;
        showCase(owner === 'yes' ? 'owned' : 'unsure');
      }
      return;
    }

    // S2「猫 / 狗」：显示分支后平滑滚到四张卡
    var pick = btn.getAttribute('data-pick');
    if (pick) {
      showBranch(pick);
      var branch = document.querySelector('.cl-branch[data-animal="' + pick + '"]');
      if (branch) {
        branch.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    // S2 分支里「就选这个」
    var caseId = btn.getAttribute('data-case');
    if (caseId) {
      showCase(caseId);
      return;
    }

    // S3 清单里「重新判断」
    var back = btn.getAttribute('data-back');
    if (back) {
      reset(back !== 's1');   // 回 S1 连 owner 一起清；回 S2 保留 owner='no'
      goStage(back);
      return;
    }
  });

  // 暴露出来方便调试，也给后续页面复用
  window.clAssist = {
    state: state,
    priority: PRIORITY,
    showCase: showCase
  };
})();
