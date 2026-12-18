/* =========================================================
   是真的吗 · 答题引擎（myths.html）
   ---------------------------------------------------------
   职责：读 js/data/myths.js 里的题库，跑「出题 → 判定」。
   改题目只改 js/data/myths.js，本文件不用动。

   两个区块互斥显隐：#intro / #quiz / #result，靠 hidden 切换，
   base.css 里 [hidden]{display:none!important} 保证显示类样式盖不掉它。
   答完最后一题进结算得分卡 #result，
   「重新做一遍」重开一轮，「下一步」由链接去 story.html。

   localStorage（cl. 前缀是项目约定，避免和同域其他页面撞键）：
   - cl.myths.best   最好成绩
   - cl.myths.resume 当前答题进度；仅当从科普页点返回箭头（?resume=1）回来时才据此恢复，
     正常进入误区排雷一律开新局并清掉残留进度
   科普页箭头只在 URL 带 ?from=quiz（即真的从答题页点解析链接跳过去）时显示，
   正常从导航进科普页不显示
   ========================================================= */

(function () {
  'use strict';

  var DATA = Array.isArray(window.CL_MYTHS) ? window.CL_MYTHS : [];
  var STORE_KEY = 'cl.myths.best';
  var RESUME_KEY = 'cl.myths.resume';

  var el = {
    intro: document.getElementById('intro'),
    quiz: document.getElementById('quiz'),
    start: document.getElementById('quiz-start'),
    best: document.getElementById('quiz-best'),
    index: document.getElementById('quiz-index'),
    total: document.getElementById('quiz-total'),
    claim: document.getElementById('quiz-claim'),
    actions: document.getElementById('quiz-actions'),
    feedback: document.getElementById('quiz-feedback'),
    verdict: document.getElementById('feedback-verdict'),
    why: document.getElementById('feedback-why'),
    source: document.getElementById('feedback-source'),
    link: document.getElementById('feedback-link'),
    next: document.getElementById('quiz-next'),
    result: document.getElementById('result'),
    resultScore: document.getElementById('result-score'),
    resultTotal: document.getElementById('result-total'),
    retry: document.getElementById('quiz-retry')
  };

  // 页面结构不对就安静退出，别在半截 DOM 上继续跑
  if (!el.quiz || !el.start) return;

  var order = [];    // 本轮出题顺序，存的是 DATA 的下标
  var step = 0;      // 当前第几题，0 起
  var answers = [];  // { index, picked, ok }
  var locked = false; // 已作答、正等「下一题」

  // 题库没加载出来时不要让人点进一片空白
  if (!DATA.length) {
    el.start.disabled = true;
    el.start.textContent = '题库还没加载';
    var warn = document.createElement('p');
    warn.className = 'cl-source';
    warn.textContent = '题库文件缺失：确认 js/data/myths.js 已加载，且 window.CL_MYTHS 是数组。';
    el.intro.appendChild(warn);
    return;
  }

  el.total.textContent = String(DATA.length);

  /* ---------- 小工具 ---------- */

  // Fisher–Yates。重做时换顺序，防止把答案背下来
  function shuffled(n) {
    var arr = [];
    for (var i = 0; i < n; i++) arr.push(i);
    for (var j = arr.length - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1));
      var t = arr[j]; arr[j] = arr[k]; arr[k] = t;
    }
    return arr;
  }

  function show(node) { if (node) node.hidden = false; }
  function hide(node) { if (node) node.hidden = true; }

  // 给题库链接加来路标记；?from=quiz 必须插在 # 锚点之前，否则锚点失效、跳到页首
  function markLink(url) {
    if (!url) return url;
    var i = url.indexOf('#');
    var base = i < 0 ? url : url.slice(0, i);
    var hash = i < 0 ? '' : url.slice(i);
    return base + (base.indexOf('?') < 0 ? '?' : '&') + 'from=quiz' + hash;
  }

  function readBest() {
    try {
      return parseInt(window.localStorage.getItem(STORE_KEY), 10) || 0;
    } catch (e) {
      return 0; // 隐私模式下 localStorage 会抛异常，成绩不记就是了
    }
  }

  function writeBest(n) {
    try {
      if (n > readBest()) window.localStorage.setItem(STORE_KEY, String(n));
    } catch (e) { /* 同上，静默 */ }
  }

  function saveProgress(picked, ok) {
    try {
      window.localStorage.setItem(RESUME_KEY, JSON.stringify({
        order: order, step: step, answers: answers, picked: picked, ok: ok
      }));
    } catch (e) { /* 存不了进度也不影响答题 */ }
  }

  function loadProgress() {
    try {
      return JSON.parse(window.localStorage.getItem(RESUME_KEY) || 'null');
    } catch (e) {
      return null;
    }
  }

  function clearProgress() {
    try { window.localStorage.removeItem(RESUME_KEY); } catch (e) { /* 静默 */ }
  }

  /* ---------- 流程 ---------- */

  function start() {
    order = shuffled(DATA.length);
    answers = [];
    step = 0;
    clearProgress();
    hide(el.intro);
    hide(el.result);
    show(el.quiz);
    render();
  }

  function render() {
    var item = DATA[order[step]];
    locked = false;

    el.index.textContent = String(step + 1);
    el.claim.textContent = '“' + item.claim + '”';

    // 按钮恢复可点，清掉上一题的选中态
    var btns = el.actions.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].removeAttribute('aria-disabled');
      btns[i].classList.remove('is-picked');
    }

    hide(el.feedback);
    el.feedback.classList.remove('is-right', 'is-wrong');

    // 焦点移到说法本身：键盘用户和读屏用户都能立刻知道换了题
    el.claim.setAttribute('tabindex', '-1');
    el.claim.focus();
  }

  function showFeedback(picked, ok) {
    locked = true;

    // 两个按钮一起锁住，并把选中的那个标出来
    var btns = el.actions.querySelectorAll('button');
    // 用 aria-disabled 而不是 disabled 属性：原生 disabled 会被浏览器套一层
    // 灰化样式，连背景和投影一起打淡，选中的那个就看不出是黄色实心了。
    // 重复作答由 locked 拦住，不依赖 disabled 的点击屏蔽。
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-disabled', 'true');
      if (String(btns[i].getAttribute('data-answer')) === String(picked)) {
        btns[i].classList.add('is-picked');
      }
    }

    var item = DATA[order[step]];
    el.feedback.classList.add(ok ? 'is-right' : 'is-wrong');
    // 判定行「答对了（绿）/ 答错了（红）」，直接写在解析前面
    el.verdict.textContent = ok ? '答对了' : '答错了';
    el.why.textContent = item.why || '';

    if (item.source) {
      el.source.textContent = '来源：' + item.source;
      show(el.source);
    } else {
      hide(el.source);
    }

    if (item.link) {
      el.link.href = markLink(item.link);
      el.link.textContent = item.linkText || '展开看看';
      show(el.link);
    } else {
      hide(el.link);
    }

    el.next.textContent = (step === order.length - 1) ? '完成 →' : '下一题 →';
    show(el.feedback);

    // 焦点落到判定上，读屏会念出结果，同时 tab 一下就能到「下一题」
    el.verdict.setAttribute('tabindex', '-1');
    el.verdict.focus();
  }

  function judge(picked) {
    if (locked) return;
    var ok = (picked === DATA[order[step]].answer);
    answers.push({ index: order[step], picked: picked, ok: ok });
    saveProgress(picked, ok);
    showFeedback(picked, ok);
  }

  function next() {
    if (!locked) return;
    if (step === order.length - 1) {
      finish();
      return;
    }
    step += 1;
    saveProgress(null, null); // 进入新的一题，标记为未作答
    render();
  }

  function finish() {
    var correct = 0;
    for (var i = 0; i < answers.length; i++) if (answers[i].ok) correct++;

    writeBest(correct);
    clearProgress();

    // 结算：进得分卡。最好成绩仍写 localStorage，回访时开屏那行小字会提
    hide(el.quiz);
    el.resultScore.textContent = String(correct);
    el.resultScore.classList.toggle('is-low', correct <= 6);
    el.resultTotal.textContent = String(DATA.length);
    show(el.result);
    el.retry.focus();
  }

  // 从科普页返回：有进度就恢复到跳走前那一步
  function resume() {
    var p = loadProgress();
    if (!p || !Array.isArray(p.order) || !Array.isArray(p.answers) || typeof p.step !== 'number') return false;
    if (p.step < 0 || p.step >= p.order.length) return false;
    order = p.order;
    step = p.step;
    answers = p.answers;
    hide(el.intro);
    hide(el.result);
    show(el.quiz);
    render();
    // picked 为 null 说明停在未作答的新题；否则恢复到答完那一刻（判定 + 解析都在）
    if (p.picked !== null && typeof p.picked !== 'undefined') showFeedback(p.picked, p.ok);
    return true;
  }

  /* ---------- 绑定 ---------- */

  el.start.addEventListener('click', start);

  el.actions.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-answer]');
    if (!btn) return;
    judge(btn.getAttribute('data-answer') === 'true');
  });

  el.next.addEventListener('click', next);

  // 得分卡上的「重新做一遍」：直接重开一轮（顺序也会重新洗）
  el.retry.addEventListener('click', start);

  // 键盘：在答题区按 1 / 2 直接选对错，按 Enter 进下一题
  document.addEventListener('keydown', function (e) {
    if (el.quiz.hidden) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (!locked && (e.key === '1' || e.key === '2')) {
      judge(e.key === '1');
    } else if (locked && e.key === 'Enter') {
      e.preventDefault();
      next();
    }
  });

  // 只有点了科普页返回箭头（?resume=1）才恢复进度；用后即清，防止下次进来又恢复
  var wantsResume = /[?&]resume=1/.test(window.location.search);
  if (wantsResume && resume()) {
    clearProgress();
    if (window.history.replaceState) window.history.replaceState(null, '', window.location.pathname);
  } else {
    // 正常进入：一律开新局，清掉任何残留进度，显示开屏
    clearProgress();
    var best = readBest();
    if (best > 0) {
      el.best.textContent = '上次你答对了 ' + best + ' / ' + DATA.length + '。';
      show(el.best);
    }
  }
})();
