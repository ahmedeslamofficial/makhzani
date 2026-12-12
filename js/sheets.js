/* مخزني — الشيتات: نموذج الصنف، تسجيل حركة، حركة سريعة لمقاس */
(function () {
  'use strict';

  var S = window.Store, U = window.UI, I = U.I;
  var Sheets = {};

  var SIZE_PRESETS = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', 'مقاس واحد'];
  var COLORS = [
    { name: 'أسود', hex: '#1B1B1B' }, { name: 'أبيض', hex: '#F7F4EC' },
    { name: 'بيج', hex: '#D9C7A9' }, { name: 'كريمي', hex: '#EFE6D4' },
    { name: 'رمادي', hex: '#8C8C8C' }, { name: 'أزرق', hex: '#2F4A66' },
    { name: 'كحلي', hex: '#232C42' }, { name: 'زيتي', hex: '#55613F' },
    { name: 'نبيتي', hex: '#6E2233' }, { name: 'زهري', hex: '#D9A6A6' },
    { name: 'بني', hex: '#6B4A34' }, { name: 'ذهبي', hex: '#B08A4A' }
  ];

  function sw(hex) { return '<span class="swatch-dot" style="background:' + U.esc(hex) + '"></span>'; }

  /* ================= نموذج الصنف ================= */

  Sheets.product = function (existing) {
    var editing = !!existing;
    var st = existing ? {
      name: existing.name,
      category: existing.category,
      sizes: existing.sizes.slice(),
      colors: existing.colors.map(function (c) { return { name: c.name, hex: c.hex }; }),
      cost: existing.cost || '',
      wholesale: existing.wholesale || '',
      retail: existing.retail || '',
      note: existing.note || ''
    } : { name: '', category: '', sizes: [], colors: [], cost: '', wholesale: '', retail: '', note: '' };

    var body =
      '<div class="field"><label class="label" for="f-name">اسم الصنف</label>' +
        '<input class="input" id="f-name" placeholder="مثلاً: عباية كتان" value="' + U.esc(st.name) + '" autocomplete="off"></div>' +

      '<div class="field"><label class="label" for="f-cat">الفئة</label>' +
        '<input class="input" id="f-cat" list="f-cats" placeholder="عبايات، قمصان، إكسسوار…" value="' + U.esc(st.category) + '" autocomplete="off">' +
        '<datalist id="f-cats">' + S.categories().map(function (c) {
          return '<option value="' + U.esc(c) + '">';
        }).join('') + '</datalist></div>' +

      '<div class="field"><label class="label">المقاسات</label>' +
        '<div class="chips" id="f-sizes"></div>' +
        '<div id="f-size-new"></div></div>' +

      '<div class="field"><label class="label">الألوان</label>' +
        '<div class="chips" id="f-colors"></div>' +
        '<div id="f-color-new"></div></div>' +

      '<div class="field-row">' +
        '<div class="field"><label class="label" for="f-cost">التكلفة</label>' +
          '<input class="input num" id="f-cost" inputmode="decimal" placeholder="0" value="' + U.esc(st.cost) + '"></div>' +
        '<div class="field"><label class="label" for="f-wholesale">جملة</label>' +
          '<input class="input num" id="f-wholesale" inputmode="decimal" placeholder="0" value="' + U.esc(st.wholesale) + '"></div>' +
        '<div class="field"><label class="label" for="f-retail">تجزئة</label>' +
          '<input class="input num" id="f-retail" inputmode="decimal" placeholder="0" value="' + U.esc(st.retail) + '"></div>' +
      '</div>' +

      '<div class="card card-pad" id="f-margin" style="margin-bottom:14px"></div>' +

      '<div class="field"><label class="label" for="f-note">ملاحظة (اختياري)</label>' +
        '<textarea class="input" id="f-note" placeholder="قماش، ورشة، أي حاجة تحب تفتكرها">' + U.esc(st.note) + '</textarea></div>' +

      '<p class="hint">الأسعار بالجنيه المصري. سيبها فاضية لو لسه مش محدّدها، وتقدر ترجع تعدّلها في أي وقت.</p>';

    var h = U.sheet({
      title: editing ? 'تعديل الصنف' : 'صنف جديد',
      full: true,
      body: body,
      foot: '<button class="btn btn-primary btn-block" id="f-save" type="button">' +
        (editing ? 'حفظ التعديلات' : 'أضف الصنف') + '</button>'
    });

    var sizesEl = h.body.querySelector('#f-sizes');
    var colorsEl = h.body.querySelector('#f-colors');
    var sizeNew = h.body.querySelector('#f-size-new');
    var colorNew = h.body.querySelector('#f-color-new');
    var marginEl = h.body.querySelector('#f-margin');

    function drawSizes() {
      sizesEl.innerHTML = SIZE_PRESETS.map(function (s) {
        var on = st.sizes.indexOf(s) !== -1;
        return '<button class="chip" type="button" data-size="' + U.esc(s) + '" aria-pressed="' + on + '">' + U.esc(s) + '</button>';
      }).join('') +
        st.sizes.filter(function (s) { return SIZE_PRESETS.indexOf(s) === -1; }).map(function (s) {
          return '<button class="chip" type="button" data-size="' + U.esc(s) + '" aria-pressed="true">' + U.esc(s) + ' ✕</button>';
        }).join('') +
        '<button class="chip chip-add" type="button" data-add-size="1">' + I.plus + ' مقاس</button>';
    }

    function drawColors() {
      colorsEl.innerHTML = COLORS.map(function (c) {
        var on = st.colors.some(function (x) { return x.name === c.name; });
        return '<button class="chip chip-color" type="button" data-color="' + U.esc(c.name) + '" aria-pressed="' + on + '">' +
          sw(c.hex) + U.esc(c.name) + '</button>';
      }).join('') +
        st.colors.filter(function (c) { return !COLORS.some(function (x) { return x.name === c.name; }); }).map(function (c) {
          return '<button class="chip chip-color" type="button" data-color="' + U.esc(c.name) + '" aria-pressed="true">' +
            sw(c.hex) + U.esc(c.name) + ' ✕</button>';
        }).join('') +
        '<button class="chip chip-add" type="button" data-add-color="1">' + I.plus + ' لون</button>';
    }

    function drawMargin() {
      var cost = S.num(h.body.querySelector('#f-cost').value);
      var retail = S.num(h.body.querySelector('#f-retail').value);
      var wholesale = S.num(h.body.querySelector('#f-wholesale').value);
      var parts = [];
      if (retail) {
        var pct = ((retail - cost) / retail) * 100;
        var cls = pct >= 45 ? 'pill-pos' : (pct >= 25 ? 'pill-warn' : 'pill-neg');
        parts.push('<span class="pill ' + cls + '">تجزئة: ربح ' + U.fmtMoney(retail - cost) + ' · ' + U.fmtPct(pct) + '</span>');
      }
      if (wholesale) {
        var pct2 = ((wholesale - cost) / wholesale) * 100;
        parts.push('<span class="pill">جملة: ربح ' + U.fmtMoney(wholesale - cost) + ' · ' + U.fmtPct(pct2) + '</span>');
      }
      marginEl.innerHTML = parts.length
        ? '<div class="small muted mb8">الهامش بيتحسب لوحده</div><div class="chips">' + parts.join('') + '</div>'
        : '<div class="small muted">اكتب التكلفة وسعر البيع، والهامش هيظهر هنا.</div>';
    }

    drawSizes(); drawColors(); drawMargin();

    sizesEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-size]');
      if (b) {
        var s = b.getAttribute('data-size');
        var i = st.sizes.indexOf(s);
        if (i === -1) st.sizes.push(s); else st.sizes.splice(i, 1);
        drawSizes();
        return;
      }
      if (e.target.closest('[data-add-size]')) {
        sizeNew.innerHTML = '<div class="flex mt8" style="gap:8px">' +
          '<input class="input" id="f-size-input" placeholder="مقاس جديد" style="height:44px">' +
          '<button class="btn btn-soft btn-sm" type="button" id="f-size-ok" style="height:44px">أضف</button></div>';
        var inp = sizeNew.querySelector('#f-size-input');
        inp.focus();
        var add = function () {
          var v = inp.value.trim();
          if (v && st.sizes.indexOf(v) === -1) st.sizes.push(v);
          sizeNew.innerHTML = '';
          drawSizes();
        };
        sizeNew.querySelector('#f-size-ok').addEventListener('click', add);
        inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); add(); } });
      }
    });

    colorsEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-color]');
      if (b) {
        var name = b.getAttribute('data-color');
        var idx = -1;
        st.colors.forEach(function (c, i) { if (c.name === name) idx = i; });
        if (idx === -1) {
          var found = COLORS.find(function (c) { return c.name === name; });
          st.colors.push({ name: name, hex: found ? found.hex : '#999999' });
        } else st.colors.splice(idx, 1);
        drawColors();
        return;
      }
      if (e.target.closest('[data-add-color]')) {
        colorNew.innerHTML = '<div class="flex mt8" style="gap:8px">' +
          '<input type="color" id="f-hex" value="#8B5B3C" style="width:48px;height:44px;border:1px solid var(--line);border-radius:11px;background:#fff;padding:3px;flex:0 0 48px">' +
          '<input class="input" id="f-color-input" placeholder="اسم اللون" style="height:44px">' +
          '<button class="btn btn-soft btn-sm" type="button" id="f-color-ok" style="height:44px">أضف</button></div>';
        var inp = colorNew.querySelector('#f-color-input');
        inp.focus();
        var add = function () {
          var v = inp.value.trim();
          if (v && !st.colors.some(function (c) { return c.name === v; })) {
            st.colors.push({ name: v, hex: colorNew.querySelector('#f-hex').value });
          }
          colorNew.innerHTML = '';
          drawColors();
        };
        colorNew.querySelector('#f-color-ok').addEventListener('click', add);
        inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); add(); } });
      }
    });

    ['#f-cost', '#f-wholesale', '#f-retail'].forEach(function (sel) {
      h.body.querySelector(sel).addEventListener('input', drawMargin);
    });

    h.foot.querySelector('#f-save').addEventListener('click', function () {
      var name = h.body.querySelector('#f-name').value.trim();
      var cat = h.body.querySelector('#f-cat').value.trim();
      var cost = h.body.querySelector('#f-cost').value;
      var wholesale = h.body.querySelector('#f-wholesale').value;
      var retail = h.body.querySelector('#f-retail').value;
      var note = h.body.querySelector('#f-note').value.trim();

      if (!name) { U.toast('اكتب اسم الصنف', 'error'); return; }
      if (!st.sizes.length) { U.toast('اختار مقاس واحد على الأقل', 'error'); return; }
      if (!st.colors.length) { U.toast('اختار لون واحد على الأقل', 'error'); return; }

      var done = function () {
        h.close();
        U.toast(editing ? 'تم حفظ التعديلات' : 'اتضاف الصنف', 'ok');
        App.refresh();
      };
      var fail = function (e) { U.toast(e.message || 'حصلت مشكلة', 'error'); };

      if (editing) {
        var sizeOps = {
          add: st.sizes.filter(function (s) { return existing.sizes.indexOf(s) === -1; }),
          remove: existing.sizes.filter(function (s) { return st.sizes.indexOf(s) === -1; })
        };
        var colorOps = {
          add: st.colors.filter(function (c) { return !existing.colors.some(function (x) { return x.name === c.name; }); }),
          remove: existing.colors.filter(function (c) { return !st.colors.some(function (x) { return x.name === c.name; }); })
        };
        S.updateProduct(existing.id, { name: name, category: cat, cost: cost, wholesale: wholesale, retail: retail, note: note }, sizeOps, colorOps)
          .then(done).catch(fail);
      } else {
        S.createProduct({ name: name, category: cat, sizes: st.sizes, colors: st.colors, cost: cost, wholesale: wholesale, retail: retail, note: note })
          .then(done).catch(fail);
      }
    });

    if (!editing) setTimeout(function () { h.body.querySelector('#f-name').focus(); }, 240);
  };

  /* ================= تسجيل حركة ================= */

  var TYPE_TILES = [
    { id: 'in', icon: 'arrowDown', cls: 'mv-in', title: 'استلام', desc: 'من الإنتاج' },
    { id: 'wholesale', icon: 'arrowUpRight', cls: 'mv-out', title: 'بيع جملة', desc: 'كميات' },
    { id: 'retail', icon: 'arrowUpRight', cls: 'mv-out', title: 'بيع تجزئة', desc: 'قطعة أو اتنين' },
    { id: 'adjust', icon: 'swap', cls: 'mv-adj', title: 'تسوية جرد', desc: 'زيادة أو نقص' },
    { id: 'damage', icon: 'alert', cls: 'mv-dmg', title: 'تلف أو فاقد', desc: 'من غير بيع' }
  ];

  Sheets.movement = function (opts) {
    opts = opts || {};
    var st = {
      type: opts.type || 'in',
      productId: opts.productId || (S.S.products[0] ? S.S.products[0].id : ''),
      variantId: opts.variantId || '',
      qty: 1,
      dir: 'in',
      note: '',
      date: S.todayISO()
    };
    if (!st.productId) { U.toast('ضيف صنف الأول', 'error'); return; }
    if (st.variantId) {
      var vv = S.variantById(st.variantId);
      if (vv) st.productId = vv.productId;
    } else {
      var first = S.variantsOf(st.productId)[0];
      if (first) st.variantId = first.id;
    }

    var body =
      '<div class="label">نوع الحركة</div>' +
      '<div class="type-grid" id="mv-types" style="margin-bottom:16px"></div>' +

      '<div class="field"><label class="label" for="mv-product">الصنف</label>' +
        '<select class="select" id="mv-product">' + S.S.products.map(function (p) {
          return '<option value="' + U.esc(p.id) + '"' + (p.id === st.productId ? ' selected' : '') + '>' + U.esc(p.name) + '</option>';
        }).join('') + '</select></div>' +

      '<div class="field"><label class="label">المقاس واللون</label><div class="variant-grid" id="mv-variants"></div></div>' +

      '<div class="field"><label class="label">الكمية</label>' +
        '<div class="stepper">' +
          '<button type="button" data-step="-1" aria-label="أقل">−</button>' +
          '<input id="mv-qty" inputmode="numeric" value="1" aria-label="الكمية">' +
          '<button type="button" data-step="1" aria-label="أكتر">+</button>' +
        '</div>' +
        '<div class="chips mt8" id="mv-quick">' +
          [5, 10, 20, 50].map(function (n) {
            return '<button class="chip" type="button" data-quick="' + n + '">' + n + '</button>';
          }).join('') +
        '</div>' +
        '<div id="mv-dir" class="mt12"></div>' +
      '</div>' +

      '<div class="field"><label class="label" for="mv-note">ملاحظة (اختياري)</label>' +
        '<input class="input" id="mv-note" placeholder="مثلاً: دفعة أولى من الورشة"></div>' +

      '<div class="field"><label class="label" for="mv-date">التاريخ</label>' +
        '<input class="input" type="date" id="mv-date" value="' + st.date + '"></div>' +

      '<div id="mv-err" class="err"></div>';

    var h = U.sheet({
      title: 'تسجيل حركة', full: true, body: body,
      foot: '<div class="small muted mb8" id="mv-summary"></div>' +
        '<button class="btn btn-primary btn-block" id="mv-save" type="button">سجّل الحركة</button>'
    });

    var typesEl = h.body.querySelector('#mv-types');
    var varEl = h.body.querySelector('#mv-variants');
    var qtyEl = h.body.querySelector('#mv-qty');
    var dirEl = h.body.querySelector('#mv-dir');
    var summaryEl = h.foot.querySelector('#mv-summary');

    function drawTypes() {
      typesEl.innerHTML = TYPE_TILES.map(function (t, i) {
        var wide = (TYPE_TILES.length % 2 === 1 && i === TYPE_TILES.length - 1) ? ' wide' : '';
        return '<button class="type-tile' + wide + '" type="button" data-type="' + t.id + '" aria-pressed="' + (st.type === t.id) + '">' +
          '<span class="mv-icon ' + t.cls + '">' + I[t.icon] + '</span>' +
          '<span><span class="t">' + t.title + '</span><span class="d">' + t.desc + '</span></span></button>';
      }).join('');
    }

    function drawVariants() {
      var vs = S.variantsOf(st.productId);
      if (!vs.length) { varEl.innerHTML = '<div class="small muted">الصنف ده مفيش له مقاسات.</div>'; return; }
      varEl.innerHTML = vs.map(function (v) {
        return '<button class="variant-opt" type="button" data-vid="' + U.esc(v.id) + '" aria-pressed="' + (st.variantId === v.id) + '">' +
          '<span>' + U.esc(v.size) + ' · ' + U.esc(v.color) + '</span>' +
          '<span class="st">' + U.fmtInt(v.stock) + '</span></button>';
      }).join('');
    }

    function drawDir() {
      if (st.type !== 'adjust') { dirEl.innerHTML = ''; return; }
      dirEl.innerHTML = '<div class="chips">' +
        '<button class="chip" type="button" data-dir="in" aria-pressed="' + (st.dir === 'in') + '">' + I.plus + ' زيادة في الجرد</button>' +
        '<button class="chip" type="button" data-dir="out" aria-pressed="' + (st.dir === 'out') + '">' + I.minus + ' نقص في الجرد</button>' +
        '</div>';
    }

    function drawSummary() {
      var v = S.variantById(st.variantId);
      var p = S.productById(st.productId);
      var delta = S.deltaFor(st.type, st.dir, st.qty);
      if (!v || !p) { summaryEl.innerHTML = ''; return; }
      var after = (v.stock || 0) + delta;
      var txt = (delta > 0 ? 'هيضيف ' + U.fmtInt(delta) : 'هيخصم ' + U.fmtInt(Math.abs(delta))) +
        ' · الرصيد هيبقى ' + U.fmtInt(after) + ' · ' + U.esc(p.name) + ' ' + U.esc(v.size) + ' · ' + U.esc(v.color);
      if (st.type === 'wholesale' && p.wholesale) {
        txt += ' · قيمة البيع ' + U.fmtMoney(p.wholesale * Math.abs(delta));
      } else if (st.type === 'retail' && p.retail) {
        txt += ' · قيمة البيع ' + U.fmtMoney(p.retail * Math.abs(delta));
      }
      summaryEl.textContent = txt;
    }

    function drawAll() { drawTypes(); drawVariants(); drawDir(); drawSummary(); }
    drawAll();

    typesEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-type]');
      if (!b) return;
      st.type = b.getAttribute('data-type');
      drawAll();
    });

    varEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-vid]');
      if (!b) return;
      st.variantId = b.getAttribute('data-vid');
      drawVariants(); drawSummary();
    });

    h.body.querySelector('#mv-product').addEventListener('change', function (e) {
      st.productId = e.target.value;
      var first = S.variantsOf(st.productId)[0];
      st.variantId = first ? first.id : '';
      drawVariants(); drawSummary();
    });

    h.body.querySelectorAll('[data-step]').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = parseInt(b.getAttribute('data-step'), 10);
        st.qty = Math.max(1, (parseInt(qtyEl.value, 10) || 0) + d);
        qtyEl.value = st.qty;
        drawSummary();
      });
    });

    qtyEl.addEventListener('input', function () {
      var v = parseInt(String(qtyEl.value).replace(/[^\d]/g, ''), 10);
      st.qty = isFinite(v) ? v : 0;
      drawSummary();
    });

    h.body.querySelector('#mv-quick').addEventListener('click', function (e) {
      var b = e.target.closest('[data-quick]');
      if (!b) return;
      st.qty = parseInt(b.getAttribute('data-quick'), 10);
      qtyEl.value = st.qty;
      drawSummary();
    });

    dirEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dir]');
      if (!b) return;
      st.dir = b.getAttribute('data-dir');
      drawDir(); drawSummary();
    });

    h.body.querySelector('#mv-note').addEventListener('input', function (e) { st.note = e.target.value; });
    h.body.querySelector('#mv-date').addEventListener('change', function (e) { st.date = e.target.value; });

    function save() {
      var v = S.variantById(st.variantId);
      if (!v) { U.toast('اختار المقاس واللون', 'error'); return; }
      if (!st.qty) { U.toast('اكتب كمية أكبر من صفر', 'error'); return; }
      var delta = S.deltaFor(st.type, st.dir, st.qty);
      var go = function () {
        S.recordMovement({
          productId: st.productId, variantId: st.variantId, type: st.type,
          dir: st.dir, qty: st.qty, note: st.note, date: st.date
        }).then(function () {
          h.close();
          U.haptic();
          U.toast(delta > 0 ? 'تم تسجيل استلام ' + U.fmtInt(delta) : 'تم تسجيل خروج ' + U.fmtInt(-delta), 'ok');
          App.refresh();
        }).catch(function (e) { U.toast(e.message || 'مش قادر أسجل', 'error'); });
      };
      if (delta < 0 && Math.abs(delta) > (v.stock || 0)) {
        U.confirm({
          title: 'الكمية أكبر من الرصيد',
          body: 'الرصيد الحالي ' + U.fmtInt(v.stock || 0) + ' بس. لو كمّلت، الرصيد هيبقى ' +
            U.fmtInt((v.stock || 0) + delta) + '. تحب نكمّل ولا تراجع الجرد؟',
          ok: 'كمّل', cancel: 'راجع'
        }).then(function (yes) { if (yes) go(); });
        return;
      }
      go();
    }

    h.foot.querySelector('#mv-save').addEventListener('click', save);
  };

  /* ================= حركة سريعة على مقاس ================= */

  Sheets.variant = function (variantId) {
    var v = S.variantById(variantId);
    if (!v) return;
    var p = S.productById(v.productId);
    var body = '<div class="flex mb12" style="gap:10px;align-items:center">' +
      sw(v.hex) +
      '<div class="grow"><div style="font-weight:600">' + U.esc(p ? p.name : '') + '</div>' +
      '<div class="small muted">' + U.esc(v.size) + ' · ' + U.esc(v.color) + '</div></div>' +
      '<div class="row-end"><div class="num" style="font-size:22px;font-weight:600">' + U.fmtInt(v.stock) + '</div>' +
      '<div class="row-sub">قطعة</div></div></div>' +
      '<div class="type-grid">' +
        TYPE_TILES.map(function (t) {
          return '<button class="type-tile" type="button" data-go-type="' + t.id + '">' +
            '<span class="mv-icon ' + t.cls + '">' + I[t.icon] + '</span>' +
            '<span><span class="t">' + t.title + '</span></span></button>';
        }).join('') +
      '</div>' +
      '<button class="btn btn-ghost btn-block mt16" type="button" data-act="history">كل حركات الصنف</button>';

    var h = U.sheet({ title: 'حركة سريعة', body: body });
    h.body.querySelectorAll('[data-go-type]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.getAttribute('data-go-type');
        h.close();
        Sheets.movement({ productId: v.productId, variantId: v.id, type: t });
      });
    });
    h.body.querySelector('[data-act="history"]').addEventListener('click', function () {
      h.close();
      App.go('#/product/' + v.productId);
    });
  };

  window.Sheets = Sheets;
})();
