/* =========================================================
   行动页 · 成本估算器（action.html）
   ---------------------------------------------------------
   读 js/data/costs.js 的单价表，按勾选项累加出区间。
   改价格只改数据文件，本文件不动。

   三条注意：
   1. 区间不取平均：下限加下限、上限加上限，给「约 580–1400 元」这种形式，
      取平均会给出一个谁都不会实际付到的数。
   2. 数量框用 number，但只在有 qty 的项目上出现；改数量直接重算，不点按钮。
   3. 诱捕笼这类「押金可退」的项目下限上限都是 0，钱不进合计，
      只在行内用一行小字说明，避免把押金算成花费。
   ========================================================= */

(function () {
  'use strict';

  var DATA = window.CL_COSTS;
  if (!DATA) return;

  var el = {
    list: document.getElementById('cost-list'),
    total: document.getElementById('cost-total'),
    count: document.getElementById('cost-count'),
    presets: document.getElementById('cost-presets')
  };

  if (!el.list || !el.total) return;

  var channel = DATA.channels[0].id;

  /* ---------- 渲染勾选行 ---------- */

  function renderList() {
    var frag = document.createDocumentFragment();

    DATA.items.forEach(function (item) {
      var row = document.createElement('li');
      row.className = 'cl-cost__item';
      row.setAttribute('data-cost', item.id);

      var label = document.createElement('label');
      label.className = 'cl-cost__pick';

      var box = document.createElement('input');
      box.type = 'checkbox';
      box.value = item.id;
      box.setAttribute('data-pick', item.id);

      var name = document.createElement('span');
      name.className = 'cl-cost__name';
      name.textContent = item.name;

      label.appendChild(box);
      label.appendChild(name);

      /* 数量框：按天、按针、按罐的项目才有 */
      if (item.qty) {
        var qtyWrap = document.createElement('span');
        qtyWrap.className = 'cl-cost__qty';

        var qty = document.createElement('input');
        qty.type = 'number';
        qty.min = String(item.qty.min);
        qty.max = String(item.qty.max);
        qty.step = '1';
        qty.value = String(item.qty.def);
        qty.disabled = true;
        qty.setAttribute('data-qty', item.id);
        qty.setAttribute('aria-label', item.name + '数量（' + item.unit + '）');

        var unit = document.createElement('span');
        unit.textContent = item.unit;

        qtyWrap.appendChild(qty);
        qtyWrap.appendChild(unit);
        label.appendChild(qtyWrap);
      }

      row.appendChild(label);

      var meta = document.createElement('p');
      meta.className = 'cl-cost__meta';

      var price = document.createElement('span');
      price.className = 'cl-cost__price';
      price.setAttribute('data-price', item.id);
      meta.appendChild(price);

      var note = document.createElement('span');
      note.className = 'cl-cost__note';
      note.textContent = item.note;
      meta.appendChild(note);

      row.appendChild(meta);
      frag.appendChild(row);
    });

    el.list.appendChild(frag);
  }

  /* ---------- 单价文字：跟着渠道变 ---------- */

  function priceText(item) {
    var text = item.priceText && item.priceText[channel];
    if (text) return text;

    var range = item.price[channel];
    if (range[0] === 0 && range[1] === 0) return '不计入花费';

    var body = range[0] === range[1]
      ? String(range[0])
      : range[0] + '–' + range[1];

    return body + ' 元／' + item.unit;
  }

  function paintPrices() {
    DATA.items.forEach(function (item) {
      var node = el.list.querySelector('[data-price="' + item.id + '"]');
      if (node) node.textContent = priceText(item);
    });
  }

  /* ---------- 合计 ---------- */

  function compute() {
    var low = 0;
    var high = 0;
    var picked = 0;

    DATA.items.forEach(function (item) {
      var box = el.list.querySelector('[data-pick="' + item.id + '"]');
      if (!box || !box.checked) return;

      picked++;

      var qty = 1;
      if (item.qty) {
        var qtyBox = el.list.querySelector('[data-qty="' + item.id + '"]');
        if (qtyBox) {
          qty = parseInt(qtyBox.value, 10);
          if (isNaN(qty) || qty < item.qty.min) qty = item.qty.min;
          if (qty > item.qty.max) qty = item.qty.max;
        }
      }

      low += item.price[channel][0] * qty;
      high += item.price[channel][1] * qty;
    });

    if (!picked) {
      el.total.textContent = '还没勾选项目';
      el.count.textContent = '勾一项就出数，多勾几项看总量';
      return;
    }

    el.total.textContent = low === high
      ? '约 ' + low + ' 元'
      : '约 ' + low + '–' + high + ' 元';

    el.count.textContent = '已选 ' + picked + ' 项，按' +
      (channel === 'public' ? '公益' : '医院') + '价估算';
  }

  /* ---------- 事件 ---------- */

  function onListChange(e) {
    var t = e.target;

    if (t.type === 'checkbox' && t.hasAttribute('data-pick')) {
      /* 勾上才让数量框可用：没勾的项目改数量没有意义，也容易让人以为已经选了 */
      var qty = el.list.querySelector('[data-qty="' + t.value + '"]');
      if (qty) qty.disabled = !t.checked;
      compute();
      return;
    }

    if (t.type === 'number' && t.hasAttribute('data-qty')) {
      compute();
    }
  }

  function bindChannel() {
    var radios = document.querySelectorAll('input[name="cost-channel"]');
    for (var i = 0; i < radios.length; i++) {
      radios[i].addEventListener('change', function (e) {
        if (!e.target.checked) return;
        channel = e.target.value;
        paintPrices();
        compute();
      });
    }
  }

  function bindPresets() {
    if (!el.presets) return;

    DATA.presets.forEach(function (preset) {
      var btn = document.createElement('button');
      btn.className = 'cl-btn cl-cost__preset';
      btn.type = 'button';
      btn.textContent = preset.name;

      btn.addEventListener('click', function () {
        applyPreset(preset);
        compute();
      });

      el.presets.appendChild(btn);
    });
  }

  /* 示例组合是「只留这些」，不是「再加上这些」：
     点第二个组合时，上一个组合的项目要清掉，否则越点越贵，看不出量级 */
  function applyPreset(preset) {
    var keep = {};

    preset.picks.forEach(function (p) {
      keep[p.id] = p.qty;
    });

    DATA.items.forEach(function (item) {
      var box = el.list.querySelector('[data-pick="' + item.id + '"]');
      if (!box) return;

      box.checked = Object.prototype.hasOwnProperty.call(keep, item.id);

      if (item.qty) {
        var qty = el.list.querySelector('[data-qty="' + item.id + '"]');
        if (qty) {
          qty.value = String(keep[item.id] || item.qty.def);
          qty.disabled = !box.checked;
        }
      }
    });
  }

  /* ---------- 启动 ---------- */

  renderList();
  paintPrices();
  bindChannel();
  bindPresets();
  el.list.addEventListener('change', onListChange);
  el.list.addEventListener('input', function (e) {
    if (e.target.type === 'number') compute();
  });
  compute();
})();
