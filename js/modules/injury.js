/* 伤情分级交互 · injury.html
 * 职责：点热区显示结果并高亮对应级别；切换猫/狗只改 data-animal。
 * 猫狗文案的显隐由 components.css 的 [data-for] 负责，这里不碰。
 * 增强反馈（滚动居中 / 淡化未命中卡 / 按钮颜色对应等级色 / 被咬抓节显隐与展开）在本文件内完成。
 */
(function () {
  'use strict';

  var injury = document.querySelector('.cl-injury');
  var gradeResult = document.getElementById('grade-result');
  if (!injury || !gradeResult) return;

  var bite = document.getElementById('bite');

  // 部位 → 等级，和文案草稿里的映射表一致
  var REGION_LEVEL = {
    ear: 'observe',
    nose: 'vet',
    coat: 'vet',
    tail: 'vet',
    belly: 'vet',
    limb: 'vet',
    mouth: 'now',
    gait: 'now'
  };

  // 三级配色：与 components.css 里 .cl-grade--* 的 --grade-color 完全一致
  var LEVEL_COLOR = {
    observe: {
      background: 'var(--c-grade-observe, var(--c-muted, #a98d16))',
      color: 'var(--c-accent-ink, #2c2c2c)'
    },
    vet: {
      background: 'var(--c-grade-vet, var(--c-accent, #ffd93d))',
      color: 'var(--c-accent-ink, #2c2c2c)'
    },
    now: {
      background: 'var(--c-grade-now, var(--c-primary, #ff6b6b))',
      color: 'var(--c-on-primary, #fffef5)'
    }
  };

  var grades = gradeResult.querySelectorAll('.cl-grade');
  var spots = injury.querySelectorAll('.cl-hotspot');
  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 让每个热区按钮的颜色和它对应的等级色条一致
  // 观察级原本是黄底，和「协助送医」撞色，这里按等级色重设
  spots.forEach(function (spot) {
    var color = LEVEL_COLOR[REGION_LEVEL[spot.dataset.region]];
    if (color) {
      spot.style.background = color.background;
      spot.style.color = color.color;
    }
  });

  injury.addEventListener('click', function (event) {
    var spot = event.target.closest('.cl-hotspot');
    if (spot) {
      var level = REGION_LEVEL[spot.dataset.region];

      // 显示结果与被咬抓那一节（点伤口后才露出来）
      gradeResult.hidden = false;
      if (bite) bite.classList.remove('is-hidden');

      // 清掉上一次的高亮和淡化
      spots.forEach(function (s) { s.classList.remove('is-current'); });
      grades.forEach(function (g) {
        g.classList.remove('is-current');
        g.style.opacity = '';
      });
      spot.classList.add('is-current');

      var target = level && gradeResult.querySelector('.cl-grade[data-level="' + level + '"]');
      if (target) {
        target.classList.add('is-current');
        // 未命中的两级淡化，命中的保持全亮，对比一眼可见
        grades.forEach(function (g) {
          if (g !== target) g.style.opacity = '0.5';
        });
      }

      // 把命中的措施卡滚到屏幕中间（没命中则退到结果区）
      (target || gradeResult).scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'center'
      });
      return;
    }

    // 切猫/狗：只改 data-animal，按钮自身状态同步一下（黄底高亮跟手）
    var pick = event.target.closest('[data-pick-animal]');
    if (pick) {
      var animal = pick.dataset.pickAnimal;
      if (animal !== 'cat' && animal !== 'dog') return;
      injury.dataset.animal = animal;
      injury.querySelectorAll('[data-pick-animal]').forEach(function (b) {
        var on = b === pick;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
    }
  });

  // 点「被咬抓受伤了该怎么办」标题展开/收起内容
  var biteTitle = document.getElementById('bite-title');
  if (bite && biteTitle) {
    function toggleBite() {
      var open = bite.classList.toggle('is-open');
      bite.classList.toggle('is-collapsed', !open);
      biteTitle.setAttribute('aria-expanded', String(open));
    }
    biteTitle.addEventListener('click', toggleBite);
    biteTitle.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleBite(); }
    });
  }
})();
