/* مخزني — شيتات الورشة: ورشة جديدة، أمر شغل، استلام */
(function () {
  'use strict';

  var S = window.Store, U = window.UI, I = U.I;
  var Sheets = window.Sheets;

  /* ================= ورشة جديدة ================= */

  Sheets.workshop = function (existing) {
    var w = existing || { name: '', phone: '', note: '' };
    var body =
      '<div class="field"><label class="label" for="w-name">اسم الورشة أو المورّد</label>' +
        '<input class="input" id="w-name" placeholder="مثلاً: ورشة الحاج سيد" value="' + U.esc(w.name) + '"></div>' +
      '<div class="field"><label class="label" for="w-phone">تليفون (اختياري)</label>' +
        '<input class="input num" id="w-phone" inputmode="tel" placeholder="01xxxxxxxxx" value="' + U.esc(w.phone) + '"></div>' +
      '<div class="field"><label class="label" for="w-note">بيشتغل في إيه (اختياري)</label>' +
        '<input class="input" id="w-note" placeholder="خياطة، تطريز، طباعة…" value="' + U.esc(w.note) + '"></div>';

    var h = U.sheet({
      title: existing ? 'تعديل الورشة' : 'ورشة جديدة',
      body: body,
      foot: '<button class="btn btn-primary btn-block" id="w-save" type="button">حفظ</button>'
    });

    h.foot.querySelector('#w-save').addEventListener('click', function () {
      var name = h.body.querySelector('#w-name').value.trim();
      if (!name) { U.toast('اكتب اسم الورشة', 'error'); return; }
      var data = {
        name: name,
        phone: h.body.querySelector('#w-phone').value.trim(),
        note: h.body.querySelector('#w-note').value.trim()
      };
      var done = function () { h.close(); U.toast('تم الحفظ', 'ok'); App.refresh(); };
      if (existing) {
        Object.assign(existing, data);
        DB.put('workshops', existing).then(done);
      } else {
        S.createWorkshop(data).then(done).catch(function (e) { U.toast(e.message, 'error'); });
      }
    });
  };

  /* ================= أمر شغل جديد ================= */

  Sheets.batch = function (presetWorkshopId) {
    if (!S.S.workshops.length) {
      U.confirm({
        title: 'مفيش ورش مسجلة',
        body: 'سجّل الورشة الأول، وبعدها تقدر ترسل لها أوامر شغل وتتابع اللي عندها.',
        ok: 'أضف ورشة', cancel: 'بعدين'
      }).then(function (yes) { if (yes) Sheets.workshop(); });
      return;
    }

    var st = { workshopId: presetWorkshopId || S.S.workshops[0].id, productId: '', qty: 1, date: S.todayISO(), note: '' };

    var body =
      '<div class="field"><label class="label" for="b-workshop">الورشة</label>' +
        '<select class="select" id="b-workshop">' + S.S.workshops.map(function (w) {
          return '<option value="' + U.esc(w.id) + '"' + (w.id === st.workshopId ? ' selected' : '') + '>' + U.esc(w.name) + '</option>';
        }).join('') + '</select></div>' +

      '<div class="field"><label class="label" for="b-product">الصنف</label>' +
        '<select class="select" id="b-product">' +
          '<option value="">— مش من الأصناف المسجلة —</option>' +
          S.S.products.map(function (p) {
            return '<option value="' + U.esc(p.id) + '">' + U.esc(p.name) + '</option>';
          }).join('') +
        '</select></div>' +

      '<div id="b-model-fields"></div>' +

      '<div class="field-row">' +
        '<div class="field"><label class="label" for="b-qty">الكمية المرسلة</label>' +
          '<input class="input num" id="b-qty" inputmode="numeric" value="1"></div>' +
        '<div class="field"><label class="label" for="b-date">تاريخ الإرسال</label>' +
          '<input class="input" type="date" id="b-date" value="' + st.date + '"></div>' +
      '</div>' +

      '<div class="field"><label class="label" for="b-note">ملاحظة (اختياري)</label>' +
        '<input class="input" id="b-note" placeholder="نوع الخيط، الموعد المتفق عليه…"></div>' +

      '<p class="hint">القطع دي بتتحسب "عند الورشة" لحد ما تستلمها، وساعتها بتنزل المخزون.</p>';

    var h = U.sheet({
      title: 'أمر شغل جديد', full: true, body: body,
      foot: '<button class="btn btn-primary btn-block" id="b-save" type="button">سجّل الأمر</button>'
    });

    var modelEl = h.body.querySelector('#b-model-fields');

    function drawModel() {
      var pid = h.body.querySelector('#b-product').value;
      st.productId = pid;
      if (!pid) {
        modelEl.innerHTML =
          '<div class="field"><label class="label" for="b-model">اسم الموديل</label>' +
            '<input class="input" id="b-model" placeholder="مثلاً: عباية كتان"></div>' +
          '<div class="field-row">' +
            '<div class="field"><label class="label" for="b-color">اللون</label><input class="input" id="b-color" placeholder="أسود"></div>' +
            '<div class="field"><label class="label" for="b-size">المقاس</label><input class="input" id="b-size" placeholder="M"></div>' +
          '</div>';
        return;
      }
      var p = S.productById(pid);
      modelEl.innerHTML =
        '<div class="field-row">' +
          '<div class="field"><label class="label" for="b-color">اللون</label><select class="select" id="b-color">' +
            p.colors.map(function (c) { return '<option value="' + U.esc(c.name) + '">' + U.esc(c.name) + '</option>'; }).join('') +
          '</select></div>' +
          '<div class="field"><label class="label" for="b-size">المقاس</label><select class="select" id="b-size">' +
            p.sizes.map(function (s) { return '<option value="' + U.esc(s) + '">' + U.esc(s) + '</option>'; }).join('') +
          '</select></div>' +
        '</div>';
    }

    drawModel();
    h.body.querySelector('#b-product').addEventListener('change', drawModel);

    h.foot.querySelector('#b-save').addEventListener('click', function () {
      var pid = h.body.querySelector('#b-product').value;
      var p = pid ? S.productById(pid) : null;
      var modelName = p ? p.name : (h.body.querySelector('#b-model') || {}).value;
      var color = (h.body.querySelector('#b-color') || {}).value || '';
      var size = (h.body.querySelector('#b-size') || {}).value || '';
      var qty = h.body.querySelector('#b-qty').value;

      S.createBatch({
        workshopId: h.body.querySelector('#b-workshop').value,
        productId: pid || null,
        modelName: modelName,
        color: color, size: size,
        qtySent: qty,
        dateSent: h.body.querySelector('#b-date').value || S.todayISO(),
        note: h.body.querySelector('#b-note').value
      }).then(function () {
        h.close();
        U.toast('اتسجل الأمر', 'ok');
        App.refresh();
      }).catch(function (e) { U.toast(e.message, 'error'); });
    });
  };

  /* ================= استلام من الورشة ================= */

  Sheets.receive = function (batchId) {
    var b = S.S.batches.find(function (x) { return x.id === batchId; });
    if (!b) return;
    var w = S.workshopById(b.workshopId);
    var remaining = b.qtySent - b.qtyReturned;
    var p = b.productId ? S.productById(b.productId) : null;

    var matchVariant = null;
    if (p) {
      matchVariant = S.variantsOf(p.id).find(function (v) { return v.size === b.size && v.color === b.color; }) || null;
    }

    var body =
      '<div class="card card-pad mb12">' +
        '<div class="small muted">' + U.esc(w ? w.name : '') + '</div>' +
        '<div style="font-weight:600;font-size:16px;margin-top:2px">' + U.esc(b.modelName) + '</div>' +
        '<div class="small muted mt8">' + U.esc(b.color) + ' · ' + U.esc(b.size) + '</div>' +
        '<div class="flex mt12" style="gap:8px;flex-wrap:wrap">' +
          '<span class="pill">مرسل ' + U.fmtInt(b.qtySent) + '</span>' +
          '<span class="pill pill-pos">استلمت ' + U.fmtInt(b.qtyReturned) + '</span>' +
          '<span class="pill pill-warn">باقي ' + U.fmtInt(remaining) + '</span>' +
        '</div>' +
      '</div>' +

      '<div class="field"><label class="label" for="r-qty">الكمية اللي رجعت دلوقتي</label>' +
        '<div class="stepper">' +
          '<button type="button" data-step="-1" aria-label="أقل">−</button>' +
          '<input id="r-qty" inputmode="numeric" value="' + remaining + '">' +
          '<button type="button" data-step="1" aria-label="أكتر">+</button>' +
        '</div></div>' +

      '<div class="field"><label class="label" for="r-date">تاريخ الاستلام</label>' +
        '<input class="input" type="date" id="r-date" value="' + S.todayISO() + '"></div>' +

      (p ? '<div class="card card-pad mb12">' +
        '<label class="flex" style="gap:10px;cursor:pointer">' +
          '<input type="checkbox" id="r-add" checked style="width:20px;height:20px;accent-color:#1A1713">' +
          '<span class="small">زوّد المخزون بالكمية دي</span>' +
        '</label>' +
        '<div id="r-variant-wrap" class="mt12">' +
          '<label class="label">تنزل على أنهي مقاس ولون</label>' +
          '<select class="select" id="r-variant">' +
            S.variantsOf(p.id).map(function (v) {
              return '<option value="' + U.esc(v.id) + '"' + (matchVariant && matchVariant.id === v.id ? ' selected' : '') + '>' +
                U.esc(v.size) + ' · ' + U.esc(v.color) + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +
      '</div>' : '<p class="hint mb12">الأمر ده مش مربوط بصنف مسجل، فهيتسجل استلام بس من غير ما يزوّد المخزون.</p>');

    var h = U.sheet({
      title: 'استلام من الورشة', body: body,
      foot: '<button class="btn btn-primary btn-block" id="r-save" type="button">تم الاستلام</button>'
    });

    var qtyEl = h.body.querySelector('#r-qty');
    h.body.querySelectorAll('[data-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var d = parseInt(btn.getAttribute('data-step'), 10);
        var cur = parseInt(qtyEl.value, 10) || 0;
        qtyEl.value = Math.max(0, Math.min(remaining, cur + d));
      });
    });

    var addEl = h.body.querySelector('#r-add');
    if (addEl) {
      addEl.addEventListener('change', function () {
        var wrap = h.body.querySelector('#r-variant-wrap');
        wrap.style.opacity = addEl.checked ? '1' : '.4';
        wrap.style.pointerEvents = addEl.checked ? '' : 'none';
      });
    }

    h.foot.querySelector('#r-save').addEventListener('click', function () {
      var q = parseInt(qtyEl.value, 10) || 0;
      var add = addEl ? addEl.checked : false;
      var vid = add ? h.body.querySelector('#r-variant').value : null;
      S.receiveBatch(b.id, q, h.body.querySelector('#r-date').value, vid, add)
        .then(function (nb) {
          h.close();
          U.toast(nb.closed ? 'الأمر اتقفل بالكامل' : 'اتسجل استلام ' + U.fmtInt(q), 'ok');
          App.refresh();
        })
        .catch(function (e) { U.toast(e.message, 'error'); });
    });
  };


  /* ================= تفاصيل حركة ================= */

  Sheets.movementDetail = function (movementId) {
    var m = S.S.movements.find(function (x) { return x.id === movementId; });
    if (!m) return;
    var p = S.productById(m.productId);
    var t = S.TYPES[m.type] || S.TYPES.adjust;

    var body =
      '<div class="card card-pad mb12">' +
        '<div class="small muted">' + U.esc(t.label) + '</div>' +
        '<div style="font-weight:600;font-size:17px;margin-top:2px">' + U.esc(p ? p.name : 'صنف محذوف') + '</div>' +
        '<div class="small muted mt8">' + U.esc(m.size) + ' · ' + U.esc(m.color) + '</div>' +
        '<div class="flex mt12" style="gap:8px;flex-wrap:wrap">' +
          '<span class="pill ' + (m.delta > 0 ? 'pill-pos' : 'pill-neg') + '">' +
            (m.delta > 0 ? '+' : '−') + U.fmtInt(Math.abs(m.delta)) + ' قطعة</span>' +
          '<span class="pill">' + U.esc(U.fmtDateFull(m.date)) + '</span>' +
        '</div>' +
        (m.note ? '<p class="small muted mt12">' + U.esc(m.note) + '</p>' : '') +
      '</div>' +
      '<p class="hint">لو الحركة دي متسجلة بالغلط، امسحها والرصيد هيرجع زي ما كان.</p>';

    var h = U.sheet({
      title: 'تفاصيل الحركة', body: body,
      foot: '<button class="btn btn-danger btn-block" id="md-del" type="button">' + I.trash + ' امسح الحركة</button>'
    });

    h.foot.querySelector('#md-del').addEventListener('click', function () {
      h.close();
      U.confirm({
        title: 'مسح الحركة',
        body: 'الرصيد هيرجع ' + U.fmtInt((S.variantById(m.variantId) || {}).stock || 0) + ' → ' +
          U.fmtInt(((S.variantById(m.variantId) || {}).stock || 0) - m.delta) + '. تحب نكمل؟',
        ok: 'امسح', danger: true
      }).then(function (yes) {
        if (!yes) return;
        S.deleteMovement(m.id).then(function () { U.toast('اتمسحت الحركة', 'ok'); App.refresh(); });
      });
    });
  };

  /* ================= تفاصيل ورشة ================= */

  Sheets.workshopDetail = function (workshopId) {
    var w = S.workshopById(workshopId);
    if (!w) return;
    var out = S.outstandingOf(w.id);
    var all = S.S.batches.filter(function (b) { return b.workshopId === w.id; })
      .sort(function (a, b) { return a.dateSent < b.dateSent ? 1 : -1; });

    var body =
      '<div class="card card-pad mb12">' +
        '<div style="font-weight:600;font-size:17px">' + U.esc(w.name) + '</div>' +
        (w.note ? '<div class="small muted mt8">' + U.esc(w.note) + '</div>' : '') +
        (w.phone ? '<a class="btn btn-ghost btn-sm mt12" href="tel:' + U.esc(w.phone.replace(/\s/g, '')) + '">' +
          I.phone + ' ' + U.esc(w.phone) + '</a>' : '') +
        '<div class="flex mt12" style="gap:8px;flex-wrap:wrap">' +
          '<span class="pill ' + (out ? 'pill-warn' : '') + '">' + U.fmtInt(out) + ' قطعة عندها</span>' +
          '<span class="pill">' + U.fmtInt(all.length) + ' أمر</span>' +
        '</div>' +
      '</div>' +
      (all.length ? all.map(function (b) {
        var rem = b.qtySent - b.qtyReturned;
        return '<div class="card card-pad" style="margin-bottom:8px">' +
          '<div class="flex" style="align-items:flex-start">' +
            '<div class="grow">' +
              '<div style="font-weight:600;font-size:14px">' + U.esc(b.modelName) + '</div>' +
              '<div class="row-sub">' + U.esc(b.color || '—') + ' · ' + U.esc(b.size || '—') + ' · ' + U.esc(U.fmtDate(b.dateSent)) + '</div>' +
            '</div>' +
            (b.closed ? '<span class="pill pill-pos">مقفول</span>' : '<span class="pill pill-warn">' + U.fmtInt(rem) + ' باقي</span>') +
          '</div>' +
          '<div class="flex mt8" style="gap:8px">' +
            (b.closed ? '' : '<button class="btn btn-soft btn-sm grow" data-recv="' + U.esc(b.id) + '">استلام</button>') +
            '<button class="btn btn-ghost btn-sm" data-del="' + U.esc(b.id) + '">' + I.trash + '</button>' +
          '</div>' +
        '</div>';
      }).join('') : '<div class="card card-pad center small muted">مفيش أوامر لسه.</div>');

    var h = U.sheet({
      title: 'الورشة', full: true, body: body,
      foot: '<div class="flex" style="gap:8px">' +
        '<button class="btn btn-ghost" id="wd-edit" type="button">' + I.edit + '</button>' +
        '<button class="btn btn-primary grow" id="wd-new" type="button">أمر شغل جديد</button>' +
        '</div>'
    });

    h.body.querySelectorAll('[data-recv]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-recv');
        h.close();
        Sheets.receive(id);
      });
    });
    h.body.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-del');
        h.close();
        Sheets.deleteBatch(id);
      });
    });
    h.foot.querySelector('#wd-new').addEventListener('click', function () {
      h.close();
      Sheets.batch(w.id);
    });
    h.foot.querySelector('#wd-edit').addEventListener('click', function () {
      h.close();
      Sheets.workshop(w);
    });
  };

  /* ================= تأكيد حذف أمر ================= */

  Sheets.deleteBatch = function (id) {
    U.confirm({
      title: 'حذف أمر الشغل',
      body: 'هيتشال الأمر من السجل. الكميات اللي اتسجلت في المخزون مش هتتغير.',
      ok: 'احذف', danger: true
    }).then(function (yes) {
      if (!yes) return;
      S.deleteBatch(id).then(function () { U.toast('اتحذف', 'ok'); App.refresh(); });
    });
  };
})();
