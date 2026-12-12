/* مخزني — الشاشات: الرئيسية، الأصناف، تفاصيل الصنف */
(function () {
  'use strict';

  var S = window.Store;
  var U = window.UI;
  var I = U.I;
  var Screens = {};

  /* ---------------- قطع مشتركة ---------------- */

  function swatchStack(p) {
    var cs = (p.colors || []).slice(0, 3);
    if (!cs.length) cs = [{ hex: '#E6E0D5' }];
    return '<div class="swatch-stack">' + cs.map(function (c) {
      return '<span style="background:' + U.esc(c.hex || '#E6E0D5') + '"></span>';
    }).join('') + '</div>';
  }

  function marginPill(p) {
    var m = S.margin(p, 'retail');
    if (!m) return '<span class="pill pill-line">من غير سعر</span>';
    var cls = m.pct >= 45 ? 'pill-pos' : (m.pct >= 25 ? 'pill-warn' : 'pill-neg');
    return '<span class="pill ' + cls + '">هامش ' + U.fmtPct(m.pct) + '</span>';
  }

  function stockPill(n, th) {
    if (n <= 0) return '<span class="pill pill-neg">خلص</span>';
    if (n <= th) return '<span class="pill pill-warn">' + U.fmtInt(n) + ' بس</span>';
    return '<span class="pill">' + U.fmtInt(n) + ' قطعة</span>';
  }

  function emptyState(o) {
    return '<div class="empty">' +
      '<div class="empty-mark">' + (I[o.icon] || I.box) + '</div>' +
      '<h3>' + U.esc(o.title) + '</h3>' +
      '<p>' + U.esc(o.text) + '</p>' +
      (o.actions || '') + '</div>';
  }

  function demoBanner() {
    if (!S.S.settings.demo) return '';
    return '<div class="banner">' + I.info +
      '<span>دي بيانات تجريبية للعرض. امسحها وابدأ بأصنافك من شاشة النسخ.</span></div>';
  }

  function marginPctOf(p) {
    var m = S.margin(p, 'retail');
    return m ? m.pct : -999;
  }

  /* ---------------- الرئيسية ---------------- */

  Screens.home = function () {
    var t = S.totals();
    var low = S.lowStock();
    var best = S.bestMargins(4);
    var hasData = S.S.products.length > 0;

    var html = demoBanner();

    if (!hasData) {
      html += '<div class="section">' + emptyState({
        icon: 'box',
        title: 'المخزن فاضي',
        text: 'ابدأ بإضافة أول صنف عندك، أو حمّل بيانات تجريبية تشوف بيها التطبيق شغال إزاي.',
        actions: '<button class="btn btn-primary btn-block" data-act="new-product">' + I.plus + ' أضف صنف</button>' +
          '<button class="btn btn-ghost btn-block mt8" data-act="demo">' + I.spark + ' حمّل بيانات تجريبية</button>' +
          '<p class="hint mt16" style="text-align:start">' +
          'البيانات بتتحفظ على الموبايل ده بس، جوه المتصفح. مفيش سيرفر ومفيش حساب، ' +
          'فلو مسحت بيانات المتصفح أو مسحت التطبيق، البيانات بتضيع. ' +
          'من شاشة <b>النسخ</b> تقدر تنزّل نسخة احتياطية في أي وقت.' +
          '</p>'
      }) + '</div>';
      return {
        appbar: { title: 'مخزني', sub: 'مخزون وأسعار' },
        html: html,
        mount: mountHome
      };
    }

    html += '<div class="hero">' +
      '<div class="hero-label">إجمالي القطع في المخزن</div>' +
      '<div class="hero-value num">' + U.fmtInt(t.pieces) + '<span class="hero-unit">قطعة</span></div>' +
      '<div class="hero-split">' +
        '<div><div class="k">قيمة المخزون بالتكلفة</div><div class="v num">' + U.fmtMoney0(t.cost) + '</div></div>' +
        '<div><div class="k">لو اتباع بالتجزئة</div><div class="v num">' + U.fmtMoney0(t.retail) + '</div></div>' +
      '</div>' +
    '</div>';

    html += '<div class="stats">' +
      '<div class="stat"><div class="k">عدد الموديلات</div><div class="v num">' + U.fmtInt(t.styles) + '</div></div>' +
      '<div class="stat"><div class="k">عند الورش</div><div class="v num">' + U.fmtInt(t.outAtWorkshop) + ' <small>قطعة</small></div></div>' +
    '</div>';

    html += '<div class="section">' +
      '<div class="section-head"><div class="section-title">مخزون محتاج متابعة</div>' +
      '<button class="section-link" data-act="new-movement">تسجيل حركة</button></div>';

    if (!low.length) {
      html += '<div class="card card-pad center small muted">كل الأصناف فوق الحد الأدنى.</div>';
    } else {
      html += '<div class="card card-list">' + low.slice(0, 6).map(function (x) {
        return '<button class="row" data-go="#/product/' + U.esc(x.product.id) + '">' +
          '<div class="mv-icon ' + (x.stock <= 0 ? 'mv-dmg' : 'mv-adj') + '">' + (x.stock <= 0 ? I.alert : I.box) + '</div>' +
          '<div class="row-main">' +
            '<div class="row-title">' + U.esc(x.product.name) + '</div>' +
            '<div class="row-sub">' + U.esc(x.variant.size) + ' · ' + U.esc(x.variant.color) + '</div>' +
          '</div>' +
          '<div class="row-end">' + stockPill(x.stock, x.threshold) + '</div>' +
        '</button>';
      }).join('') + '</div>';
      if (low.length > 6) {
        html += '<button class="section-link mt8" data-go="#/products">+ ' + U.fmtInt(low.length - 6) + ' كمان</button>';
      }
    }
    html += '</div>';

    if (best.length) {
      html += '<div class="section">' +
        '<div class="section-head"><div class="section-title">أعلى هامش</div></div>' +
        '<div class="card card-list">' + best.map(function (b) {
          return '<button class="row" data-go="#/product/' + U.esc(b.product.id) + '">' +
            '<div class="row-main">' +
              '<div class="row-title">' + U.esc(b.product.name) + '</div>' +
              '<div class="row-sub">ربح القطعة ' + U.fmtMoney(b.m.profit) + '</div>' +
            '</div>' +
            '<div class="row-end"><span class="pill pill-pos">' + U.fmtPct(b.m.pct) + '</span></div>' +
          '</button>';
        }).join('') + '</div></div>';
    }

    html += '<div class="section">' +
      '<div class="section-head"><div class="section-title">آخر الحركة</div>' +
      '<button class="section-link" data-go="#/movements">الكل</button></div>' +
      movementsListHTML(S.allMovements().slice(0, 5), false) +
    '</div>';

    return { appbar: { title: 'مخزني', sub: U.dayLabel(S.todayISO()) }, html: html, mount: mountHome };
  };

  function mountHome(root) {
    root.querySelectorAll('[data-act="demo"]').forEach(function (b) {
      b.addEventListener('click', function () {
        S.loadDemo().then(function () { U.toast('تم تحميل البيانات التجريبية', 'ok'); App.refresh(); });
      });
    });
    root.querySelectorAll('[data-act="new-product"]').forEach(function (b) {
      b.addEventListener('click', function () { Sheets.product(); });
    });
    root.querySelectorAll('[data-act="new-movement"]').forEach(function (b) {
      b.addEventListener('click', function () { Sheets.movement(); });
    });
  }

  /* ---------------- الأصناف ---------------- */

  Screens.products = function () {
    var f = App.filters.products;
    var cats = S.categories();
    var list = S.S.products.slice().sort(function (a, b) {
      return (b.updatedAt || '').localeCompare(a.updatedAt || '');
    });

    if (f.cat) list = list.filter(function (p) { return p.category === f.cat; });
    if (f.q) {
      var q = f.q.trim().toLowerCase();
      list = list.filter(function (p) {
        return (p.name + ' ' + p.category + ' ' + (p.note || '')).toLowerCase().indexOf(q) !== -1;
      });
    }

    var html = demoBanner();
    html += '<div class="search" style="margin-bottom:10px">' + I.search +
      '<input id="p-search" type="search" placeholder="دور على صنف…" value="' + U.esc(f.q) + '">' +
      '</div>';

    if (cats.length > 1 || (cats.length === 1 && f.cat)) {
      html += '<div class="chips" style="margin-bottom:14px">' +
        '<button class="chip" data-cat="" aria-pressed="' + (!f.cat) + '">الكل</button>' +
        cats.map(function (c) {
          return '<button class="chip" data-cat="' + U.esc(c) + '" aria-pressed="' + (f.cat === c) + '">' + U.esc(c) + '</button>';
        }).join('') + '</div>';
    }

    if (!S.S.products.length) {
      html += emptyState({
        icon: 'hanger', title: 'مفيش أصناف لسه',
        text: 'كل صنف بتضيفه بيفتح مقاساته وألوانه كلها برصيد صفر، وبعدها تسجل استلام وبيع.',
        actions: '<button class="btn btn-primary btn-block" data-act="new-product">' + I.plus + ' أضف صنف</button>'
      });
    } else if (!list.length) {
      html += '<div class="empty"><h3>مفيش نتايج</h3><p>جرّب كلمة تانية أو شيل فلتر الفئة.</p></div>';
    } else {
      html += '<div class="card card-list">' + list.map(function (p) {
        var pieces = S.piecesOf(p.id);
        var vs = S.variantsOf(p.id).length;
        var m = S.margin(p, 'retail');
        var marginTxt = m ? 'هامش ' + U.fmtPct(m.pct) : 'من غير سعر';
        return '<button class="row" data-go="#/product/' + U.esc(p.id) + '">' +
          swatchStack(p) +
          '<div class="row-main">' +
            '<div class="row-title">' + U.esc(p.name) + '</div>' +
            '<div class="row-sub">' + U.esc(p.category || 'من غير فئة') + ' · ' + marginTxt + '</div>' +
          '</div>' +
          '<div class="row-end">' +
            '<div class="num" style="font-size:15.5px;font-weight:600;line-height:1.3">' + U.fmtInt(pieces) + '</div>' +
            '<div class="row-sub">قطعة</div>' +
          '</div>' +
        '</button>';
      }).join('') + '</div>';
    }

    html += '<div class="fab-row"><button class="btn btn-primary btn-block" data-act="new-product">' +
      I.plus + ' صنف جديد</button></div>';

    return {
      appbar: { title: 'الأصناف', sub: U.fmtInt(S.S.products.length) + ' موديل' },
      html: html,
      mount: function (root) {
        var inp = root.querySelector('#p-search');
        var timer = null;
        inp.addEventListener('input', function () {
          clearTimeout(timer);
          var v = inp.value;
          timer = setTimeout(function () {
            App.filters.products.q = v;
            App.refresh();
            var again = document.getElementById('p-search');
            if (again) { again.focus(); again.setSelectionRange(v.length, v.length); }
          }, 260);
        });
        root.querySelectorAll('[data-cat]').forEach(function (b) {
          b.addEventListener('click', function () {
            App.filters.products.cat = b.getAttribute('data-cat');
            App.refresh();
          });
        });
        root.querySelectorAll('[data-act="new-product"]').forEach(function (b) {
          b.addEventListener('click', function () { Sheets.product(); });
        });
      }
    };
  };

  /* ---------------- تفاصيل صنف ---------------- */

  Screens.product = function (id) {
    var p = S.productById(id);
    if (!p) return null;
    var vs = S.variantsOf(p.id);
    var th = S.num(S.S.settings.lowStock) || 3;
    var mR = S.margin(p, 'retail');
    var mW = S.margin(p, 'wholesale');
    var pieces = S.piecesOf(p.id);

    var html = '<div class="detail-head">' +
      '<div class="flex" style="align-items:flex-start">' +
        '<div class="grow">' +
          '<div style="font-size:19px;font-weight:600;letter-spacing:-.01em;line-height:1.35">' + U.esc(p.name) + '</div>' +
          '<div class="small muted mt8">' + U.esc(p.category || 'من غير فئة') + ' · ' + U.fmtInt(vs.length) + ' مقاس ولون</div>' +
        '</div>' +
        swatchStack(p) +
      '</div>' +
      '<div class="price-grid">' +
        '<div class="price-cell"><div class="k">التكلفة</div><div class="v">' + U.fmtMoney(p.cost) + '</div></div>' +
        '<div class="price-cell"><div class="k">جملة</div><div class="v">' + U.fmtMoney(p.wholesale) + '</div></div>' +
        '<div class="price-cell"><div class="k">تجزئة</div><div class="v">' + U.fmtMoney(p.retail) + '</div></div>' +
      '</div>' +
      '<div class="flex mt12" style="gap:8px;flex-wrap:wrap">' +
        (mR ? '<span class="pill ' + (mR.pct >= 45 ? 'pill-pos' : (mR.pct >= 25 ? 'pill-warn' : 'pill-neg')) + '">' +
          'ربح التجزئة ' + U.fmtMoney(mR.profit) + ' · ' + U.fmtPct(mR.pct) + '</span>' : '<span class="pill pill-line">مفيش سعر تجزئة</span>') +
        (mW ? '<span class="pill">ربح الجملة ' + U.fmtMoney(mW.profit) + '</span>' : '') +
        '<span class="pill">' + U.fmtInt(pieces) + ' قطعة</span>' +
      '</div>' +
      (p.note ? '<p class="small muted mt12">' + U.esc(p.note) + '</p>' : '') +
    '</div>';

    /* مصفوفة المقاسات × الألوان */
    var sizes = p.sizes.slice();
    var colors = p.colors.slice();
    var head = '<tr><th></th>' + colors.map(function (c) {
      return '<th><div class="th-color"><span class="swatch-dot" style="background:' + U.esc(c.hex) + '"></span>' +
        '<span>' + U.esc(c.name) + '</span></div></th>';
    }).join('') + '</tr>';

    var body = sizes.map(function (size) {
      var cells = colors.map(function (c) {
        var v = vs.find(function (x) { return x.size === size && x.color === c.name; });
        if (!v) return '<td><div class="cell empty">—</div></td>';
        var cls = v.stock <= 0 ? 'zero out' : (v.stock <= th ? 'low' : '');
        return '<td><button class="cell ' + cls + '" data-variant="' + U.esc(v.id) + '" ' +
          'aria-label="' + U.esc(size + ' ' + c.name + ' ' + v.stock) + '">' + U.fmtInt(v.stock) + '</button></td>';
      }).join('');
      return '<tr><th scope="row">' + U.esc(size) + '</th>' + cells + '</tr>';
    }).join('');

    html += '<div class="section">' +
      '<div class="section-head"><div class="section-title">الرصيد بالمقاس واللون</div>' +
      '<div class="small muted">اضغط على الخانة تسجل حركة</div></div>' +
      '<div class="matrix-wrap"><table class="matrix"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>' +
    '</div>';

    html += '<div class="fab-row"><button class="btn btn-primary btn-block" data-act="new-movement">' +
      I.plus + ' حركة جديدة</button></div>';

    var ms = S.movementsOf(p.id);
    html += '<div class="section">' +
      '<div class="section-head"><div class="section-title">حركة الصنف</div>' +
      '<div class="small muted">' + U.fmtInt(ms.length) + ' حركة</div></div>' +
      (ms.length ? movementsListHTML(ms.slice(0, 40), false) :
        '<div class="card card-pad center small muted">لسه مفيش حركات على الصنف ده.</div>') +
    '</div>';

    return {
      appbar: {
        title: 'الصنف',
        back: true,
        actions:
          '<button class="appbar-btn" type="button" data-act="edit" aria-label="تعديل">' + I.edit + '</button>' +
          '<button class="appbar-btn" type="button" data-act="del" aria-label="حذف">' + I.trash + '</button>'
      },
      html: html,
      mount: function (root) {
        root.querySelectorAll('[data-variant]').forEach(function (b) {
          b.addEventListener('click', function () {
            Sheets.variant(b.getAttribute('data-variant'));
          });
        });
        root.querySelector('[data-act="new-movement"]').addEventListener('click', function () {
          Sheets.movement({ productId: p.id });
        });
        document.querySelector('[data-act="edit"]').addEventListener('click', function () {
          Sheets.product(p);
        });
        document.querySelector('[data-act="del"]').addEventListener('click', function () {
          U.confirm({
            title: 'حذف الصنف',
            body: 'هيتشال "' + p.name + '" ومعاه كل مقاساته وألوانه وحركاته. مش ممكن نرجع بعدها.',
            ok: 'احذف', danger: true
          }).then(function (yes) {
            if (!yes) return;
            S.deleteProduct(p.id).then(function () {
              U.toast('اتحذف الصنف', 'ok');
              App.go('#/products');
            });
          });
        });
      }
    };
  };

  /* ---------------- قائمة الحركات (مشتركة) ---------------- */

  function movementRow(m, showProduct) {
    var p = S.productById(m.productId);
    var t = S.TYPES[m.type] || S.TYPES.adjust;
    var iconCls = t.kind === 'in' ? 'mv-in' : (t.kind === 'out' ? 'mv-out' : (t.kind === 'dmg' ? 'mv-dmg' : 'mv-adj'));
    var icon = t.kind === 'in' ? I.arrowDown : (t.kind === 'out' ? I.arrowUpRight : (t.kind === 'dmg' ? I.alert : I.swap));
    var sign = m.delta > 0 ? '+' : '−';
    var title = showProduct || !p ? (p ? p.name : 'صنف محذوف') : t.label;
    var sub = showProduct
      ? t.label + ' · ' + U.esc(m.size) + ' · ' + U.esc(m.color) + (m.note ? ' · ' + U.esc(m.note) : '')
      : (U.esc(m.size) + ' · ' + U.esc(m.color) + (m.note ? ' · ' + U.esc(m.note) : ''));
    return '<button class="row" type="button" data-mv="' + U.esc(m.id) + '">' +
      '<div class="mv-icon ' + iconCls + '">' + icon + '</div>' +
      '<div class="row-main">' +
        '<div class="row-title">' + U.esc(title) + '</div>' +
        '<div class="row-sub">' + sub + '</div>' +
      '</div>' +
      '<div class="row-end"><span class="' + (m.delta > 0 ? 'qty-pos' : 'qty-neg') + '">' +
        sign + U.fmtInt(Math.abs(m.delta)) + '</span></div>' +
    '</button>';
  }

  function movementsListHTML(list, showProduct) {
    if (!list.length) return '<div class="card card-pad center small muted">مفيش حركة.</div>';
    var groups = [];
    list.forEach(function (m) {
      var g = groups[groups.length - 1];
      if (!g || g.date !== m.date) { g = { date: m.date, items: [] }; groups.push(g); }
      g.items.push(m);
    });
    return groups.map(function (g) {
      return '<div class="card card-list" style="margin-bottom:10px">' +
        '<div class="date-head" style="padding:10px 14px 4px">' + U.esc(U.dayLabel(g.date)) + '</div>' +
        g.items.map(function (m) { return movementRow(m, showProduct); }).join('') +
        '</div>';
    }).join('');
  }

  window.Screens = Screens;
  window.ScreenParts = {
    swatchStack: swatchStack, marginPill: marginPill, stockPill: stockPill,
    emptyState: emptyState, demoBanner: demoBanner, movementsListHTML: movementsListHTML,
    movementRow: movementRow, marginPctOf: marginPctOf
  };
})();
