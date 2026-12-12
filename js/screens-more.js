/* مخزني — الشاشات: الحركة، الورشة، النسخ الاحتياطي */
(function () {
  'use strict';

  var S = window.Store, U = window.UI, I = U.I;
  var P = window.ScreenParts;
  var Screens = window.Screens;

  /* ================= الحركة ================= */

  var FILTERS = [
    { id: 'all', label: 'الكل' },
    { id: 'in', label: 'استلام' },
    { id: 'sale', label: 'بيع' },
    { id: 'adjust', label: 'تسويات' },
    { id: 'damage', label: 'تلف' }
  ];

  function matchFilter(m, f) {
    if (f === 'all') return true;
    if (f === 'sale') return m.type === 'wholesale' || m.type === 'retail';
    return m.type === f;
  }

  Screens.movements = function () {
    var f = App.filters.movements.type;
    var list = S.allMovements().filter(function (m) { return matchFilter(m, f); });

    var html = '<div class="seg" role="tablist" style="margin-bottom:14px">' +
      FILTERS.map(function (x) {
        return '<button role="tab" data-filter="' + x.id + '" aria-selected="' + (f === x.id) + '">' + x.label + '</button>';
      }).join('') + '</div>';

    if (!list.length) {
      html += P.emptyState({
        icon: 'swap', title: 'مفيش حركة هنا',
        text: 'كل استلام أو بيع أو تسوية بتتسجل هنا بالتاريخ، والرصيد بيتحدّث لوحده.',
        actions: '<button class="btn btn-primary btn-block" data-act="new-movement">' + I.plus + ' سجّل حركة</button>'
      });
    } else {
      html += P.movementsListHTML(list.slice(0, 200), true);
      if (list.length > 200) html += '<p class="small muted center mt8">بيظهر آخر 200 حركة.</p>';
    }

    html += '<div class="fab-row"><button class="btn btn-primary btn-block" data-act="new-movement">' +
      I.plus + ' تسجيل حركة</button></div>';

    return {
      appbar: { title: 'الحركة', sub: U.fmtInt(S.S.movements.length) + ' حركة مسجلة' },
      html: html,
      mount: function (root) {
        root.querySelectorAll('[data-filter]').forEach(function (b) {
          b.addEventListener('click', function () {
            App.filters.movements.type = b.getAttribute('data-filter');
            App.refresh();
          });
        });
        root.querySelectorAll('[data-act="new-movement"]').forEach(function (b) {
          b.addEventListener('click', function () { Sheets.movement(); });
        });
        root.querySelectorAll('[data-mv]').forEach(function (b) {
          b.addEventListener('click', function () { Sheets.movementDetail(b.getAttribute('data-mv')); });
        });
      }
    };
  };

  /* ================= الورشة ================= */

  Screens.workshop = function () {
    var tab = App.filters.workshop.tab;
    var open = S.openBatches();
    var totalOut = open.reduce(function (a, b) { return a + (b.qtySent - b.qtyReturned); }, 0);

    var html = '<div class="seg" style="margin-bottom:14px">' +
      '<button data-tab="open" aria-selected="' + (tab === 'open') + '">أوامر مفتوحة' +
        (open.length ? ' · ' + U.fmtInt(open.length) : '') + '</button>' +
      '<button data-tab="list" aria-selected="' + (tab === 'list') + '">الورش' +
        (S.S.workshops.length ? ' · ' + U.fmtInt(S.S.workshops.length) : '') + '</button>' +
      '</div>';

    if (tab === 'open') {
      if (!S.S.workshops.length) {
        html += P.emptyState({
          icon: 'scissors', title: 'سجّل ورشك الأول',
          text: 'كل ورشة أو مورّد تشتغل معاه، تسجل هنا اللي بعتّه واللي رجع.',
          actions: '<button class="btn btn-primary btn-block" data-act="new-workshop">' + I.plus + ' ورشة جديدة</button>'
        });
      } else if (!open.length) {
        html += '<div class="card card-pad center">' +
          '<div class="small muted">مفيش قطع عند الورش حاليًا.</div>' +
          '<button class="btn btn-soft btn-sm mt12" data-act="new-batch">أمر شغل جديد</button></div>';
      } else {
        html += '<div class="stats" style="margin-bottom:14px">' +
          '<div class="stat"><div class="k">قطع عند الورش</div><div class="v num">' + U.fmtInt(totalOut) + '</div></div>' +
          '<div class="stat"><div class="k">أوامر مفتوحة</div><div class="v num">' + U.fmtInt(open.length) + '</div></div>' +
        '</div>';
        html += open.map(function (b) {
          var w = S.workshopById(b.workshopId);
          var rem = b.qtySent - b.qtyReturned;
          var days = U.daysAgo(b.dateSent);
          return '<div class="card card-pad" style="margin-bottom:10px">' +
            '<div class="flex" style="align-items:flex-start">' +
              '<div class="grow">' +
                '<div style="font-weight:600">' + U.esc(b.modelName) + '</div>' +
                '<div class="small muted mt8">' + U.esc(b.color || '—') + ' · ' + U.esc(b.size || '—') + ' · ' +
                  U.esc(w ? w.name : 'ورشة محذوفة') + '</div>' +
              '</div>' +
              '<span class="pill pill-warn">' + U.fmtInt(rem) + ' عندها</span>' +
            '</div>' +
            '<div class="flex mt12" style="gap:8px;flex-wrap:wrap">' +
              '<span class="pill">مرسل ' + U.fmtInt(b.qtySent) + '</span>' +
              '<span class="pill">رجع ' + U.fmtInt(b.qtyReturned) + '</span>' +
              '<span class="pill pill-line">' + U.esc(U.fmtDate(b.dateSent)) + '</span>' +
              (days !== null && days > 14 ? '<span class="pill pill-neg">من ' + U.fmtInt(days) + ' يوم</span>' : '') +
            '</div>' +
            (b.note ? '<p class="small muted mt8">' + U.esc(b.note) + '</p>' : '') +
            '<div class="flex mt12" style="gap:8px">' +
              '<button class="btn btn-primary btn-sm grow" data-receive="' + U.esc(b.id) + '">' + I.arrowDown + ' استلام</button>' +
              '<button class="btn btn-ghost btn-sm" data-delbatch="' + U.esc(b.id) + '" aria-label="حذف">' + I.trash + '</button>' +
            '</div>' +
          '</div>';
        }).join('');
      }
    } else {
      if (!S.S.workshops.length) {
        html += P.emptyState({
          icon: 'scissors', title: 'مفيش ورش',
          text: 'سجّل أسماء الورش والموردين اللي بتشتغل معاهم.',
          actions: '<button class="btn btn-primary btn-block" data-act="new-workshop">' + I.plus + ' ورشة جديدة</button>'
        });
      } else {
        html += '<div class="card card-list">' + S.S.workshops.map(function (w) {
          var out = S.outstandingOf(w.id);
          var batches = S.S.batches.filter(function (b) { return b.workshopId === w.id; });
          return '<button class="row" data-workshop="' + U.esc(w.id) + '">' +
            '<div class="set-ico">' + I.scissors + '</div>' +
            '<div class="row-main">' +
              '<div class="row-title">' + U.esc(w.name) + '</div>' +
              '<div class="row-sub">' + (w.note ? U.esc(w.note) + ' · ' : '') + U.fmtInt(batches.length) + ' أمر</div>' +
            '</div>' +
            '<div class="row-end">' + (out ? '<span class="pill pill-warn">' + U.fmtInt(out) + ' عندها</span>' : '<span class="pill">مفيش شغل</span>') + '</div>' +
          '</button>';
        }).join('') + '</div>';
      }
    }

    html += '<div class="fab-row"><button class="btn btn-primary btn-block" data-act="new-batch">' +
      I.plus + ' أمر شغل جديد</button></div>';

    return {
      appbar: {
        title: 'الورشة',
        sub: U.fmtInt(S.S.workshops.length) + ' ورشة',
        actions: '<button class="appbar-btn" type="button" data-act="new-workshop" aria-label="ورشة جديدة">' + I.plus + '</button>'
      },
      html: html,
      mount: function (root) {
        root.querySelectorAll('[data-tab]').forEach(function (b) {
          b.addEventListener('click', function () {
            App.filters.workshop.tab = b.getAttribute('data-tab');
            App.refresh();
          });
        });
        root.querySelectorAll('[data-receive]').forEach(function (b) {
          b.addEventListener('click', function () { Sheets.receive(b.getAttribute('data-receive')); });
        });
        root.querySelectorAll('[data-delbatch]').forEach(function (b) {
          b.addEventListener('click', function () { Sheets.deleteBatch(b.getAttribute('data-delbatch')); });
        });
        root.querySelectorAll('[data-workshop]').forEach(function (b) {
          b.addEventListener('click', function () { Sheets.workshopDetail(b.getAttribute('data-workshop')); });
        });
        root.querySelectorAll('[data-act="new-batch"]').forEach(function (b) {
          b.addEventListener('click', function () { Sheets.batch(); });
        });
        root.querySelectorAll('[data-act="new-workshop"]').forEach(function (b) {
          b.addEventListener('click', function () { Sheets.workshop(); });
        });
      }
    };
  };

  /* ================= النسخ الاحتياطي والإعدادات ================= */

  Screens.backup = function () {
    var t = S.totals();
    var html = '';

    html += '<div class="card card-pad" style="border-color:#E8D9C8;background:#FBF6EF">' +
      '<div class="flex" style="align-items:flex-start;gap:10px">' +
        '<span class="set-ico" style="background:#F2E8DD;color:#6B4426">' + I.alert + '</span>' +
        '<div class="grow"><div style="font-weight:600;font-size:14px">البيانات على الموبايل ده بس</div>' +
        '<p class="small muted mt8">مفيش سيرفر ومفيش حساب. كل حاجة محفوظة جوه المتصفح على الجهاز ده. ' +
        'لو مسحت بيانات المتصفح، أو غيّرت عنوان التطبيق، أو مسحت التطبيق من الشاشة، البيانات بتضيع. ' +
        'اعمل نسخة احتياطية كل فترة، واحتفظ بالملف بره الموبايل.</p></div>' +
      '</div>' +
      '<button class="btn btn-primary btn-block mt12" data-act="export">' + I.download + ' نزّل نسخة احتياطية</button>' +
      '<p class="hint center">ملف واحد فيه كل حاجة: الأصناف، الأرصدة، الحركة، والورش.</p>' +
    '</div>';

    html += '<div class="section"><div class="section-head"><div class="section-title">نقل البيانات</div></div>' +
      '<div class="card card-list">' +
        '<button class="set-row" data-act="import">' +
          '<div class="set-ico">' + I.upload + '</div>' +
          '<div class="row-main"><div class="row-title">استيراد نسخة احتياطية</div>' +
          '<div class="row-sub">من ملف JSON نزّلته من التطبيق</div></div>' +
          '<div class="row-chev">' + I.chevron + '</div></button>' +
        '<button class="set-row" data-act="csv">' +
          '<div class="set-ico">' + I.file + '</div>' +
          '<div class="row-main"><div class="row-title">تصدير الأصناف والأرصدة (CSV)</div>' +
          '<div class="row-sub">يفتح في Excel أو Google Sheets</div></div>' +
          '<div class="row-chev">' + I.chevron + '</div></button>' +
      '</div></div>';

    html += '<div class="section"><div class="section-head"><div class="section-title">البيانات</div></div>' +
      '<div class="card card-list">' +
        '<button class="set-row" data-act="demo">' +
          '<div class="set-ico">' + I.spark + '</div>' +
          '<div class="row-main"><div class="row-title">' + (S.S.settings.demo ? 'إعادة تحميل البيانات التجريبية' : 'تحميل بيانات تجريبية') + '</div>' +
          '<div class="row-sub">أصناف وأرقام للعرض بس، عشان تشوف التطبيق شغال</div></div>' +
          '<div class="row-chev">' + I.chevron + '</div></button>' +
        '<button class="set-row" data-act="wipe">' +
          '<div class="set-ico" style="background:#F8E8E5;color:#9C3A31">' + I.trash + '</div>' +
          '<div class="row-main"><div class="row-title" style="color:#9C3A31">مسح كل البيانات</div>' +
          '<div class="row-sub">يبدأ من الصفر — اعمل نسخة الأول</div></div>' +
          '<div class="row-chev">' + I.chevron + '</div></button>' +
      '</div></div>';

    html += '<div class="section"><div class="section-head"><div class="section-title">إعدادات</div></div>' +
      '<div class="card card-pad">' +
        '<label class="label" for="s-low">الحد الأدنى للتنبيه</label>' +
        '<div class="flex" style="gap:10px">' +
          '<input class="input num" id="s-low" inputmode="numeric" style="max-width:110px" value="' + U.esc(S.S.settings.lowStock) + '">' +
          '<span class="small muted grow">لما رصيد مقاس يبقى أقل من أو يساوي الرقم ده، يظهر في "مخزون محتاج متابعة".</span>' +
        '</div>' +
      '</div></div>';

    html += '<div class="section"><div class="section-head"><div class="section-title">الحالة</div></div>' +
      '<div class="card card-pad">' +
        '<div class="flex" style="justify-content:space-between"><span class="small muted">أصناف</span><span class="num small">' + U.fmtInt(t.styles) + '</span></div>' +
        '<div class="flex mt8" style="justify-content:space-between"><span class="small muted">مقاسات وألوان</span><span class="num small">' + U.fmtInt(t.variants) + '</span></div>' +
        '<div class="flex mt8" style="justify-content:space-between"><span class="small muted">حركات مسجلة</span><span class="num small">' + U.fmtInt(S.S.movements.length) + '</span></div>' +
        '<div class="flex mt8" style="justify-content:space-between"><span class="small muted">أوامر ورش</span><span class="num small">' + U.fmtInt(S.S.batches.length) + '</span></div>' +
        '<div class="flex mt8" style="justify-content:space-between"><span class="small muted">المساحة المستخدمة</span><span class="num small" id="s-usage">…</span></div>' +
        '<div class="rule"></div>' +
        '<div class="flex" style="justify-content:space-between"><span class="small muted">الإصدار</span><span class="small num">1.0</span></div>' +
        '<p class="hint mt12">التطبيق شغال من غير إنترنت بعد أول تحميل. لو ضفت في المفضلة أو على الشاشة الرئيسية، بيفتح زي أي تطبيق.</p>' +
      '</div></div>';

    return {
      appbar: { title: 'النسخ والبيانات', sub: 'كل حاجة محفوظة على الجهاز' },
      html: html,
      mount: function (root) {
        root.querySelector('[data-act="export"]').addEventListener('click', App.exportJSON);
        root.querySelector('[data-act="csv"]').addEventListener('click', App.exportCSV);
        root.querySelector('[data-act="import"]').addEventListener('click', App.pickFile);
        root.querySelector('[data-act="demo"]').addEventListener('click', function () {
          U.confirm({
            title: 'تحميل بيانات تجريبية',
            body: 'هيتم استبدال أي بيانات موجودة ببيانات العرض التجريبية. تحب تكمل؟',
            ok: 'حمّل التجريبي', danger: true
          }).then(function (yes) {
            if (!yes) return;
            S.loadDemo().then(function () { U.toast('تم تحميل البيانات التجريبية', 'ok'); App.go('#/home'); });
          });
        });
        root.querySelector('[data-act="wipe"]').addEventListener('click', function () {
          U.confirm({
            title: 'مسح كل البيانات',
            body: 'هيتم مسح كل الأصناف والحركات والورش من الجهاز. مفيش رجوع إلا لو عندك نسخة احتياطية.',
            ok: 'امسح كل حاجة', danger: true
          }).then(function (yes) {
            if (!yes) return;
            S.wipe().then(function () { U.toast('اتمسحت البيانات', 'ok'); App.go('#/home'); });
          });
        });
        var low = root.querySelector('#s-low');
        low.addEventListener('change', function () {
          var v = Math.max(0, parseInt(low.value, 10) || 0);
          low.value = v;
          S.setSetting('lowStock', v).then(function () { U.toast('تم الحفظ', 'ok'); });
        });
        DB.usage().then(function (u) {
          var el = root.querySelector('#s-usage');
          if (!el) return;
          el.textContent = u ? (Math.max(1, Math.round(u.used / 1024)) + ' ك.ب') : '—';
        });
      }
    };
  };
})();
