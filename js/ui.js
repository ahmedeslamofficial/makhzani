/* مخزني — أدوات الواجهة: أيقونات، تنسيق أرقام وتواريخ، شيتات، تنبيهات */
(function () {
  'use strict';

  /* ---------------- أيقونات ---------------- */
  function svg(inner, extra) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' +
      (extra ? ' ' + extra : '') + '>' + inner + '</svg>';
  }

  var I = {
    home: svg('<path d="M4 10.6 12 4l8 6.6V19a1.7 1.7 0 0 1-1.7 1.7H5.7A1.7 1.7 0 0 1 4 19v-8.4Z"/><path d="M9.6 20.7v-6.4h4.8v6.4"/>'),
    hanger: svg('<path d="M12 8.4V7a2.2 2.2 0 1 1 2.2 2.2"/><path d="M12 8.4 3.7 14.1a1.4 1.4 0 0 0 .8 2.6h15a1.4 1.4 0 0 0 .8-2.6L12 8.4Z"/>'),
    swap: svg('<path d="M7 4.5v15M7 19.5l-2.6-2.6M7 19.5l2.6-2.6"/><path d="M17 19.5v-15M17 4.5l-2.6 2.6M17 4.5l2.6 2.6"/>'),
    scissors: svg('<circle cx="6.2" cy="6.2" r="2.2"/><circle cx="6.2" cy="17.8" r="2.2"/><path d="M8.1 7.7 19 17.6M8.1 16.3 19 6.4"/>'),
    save: svg('<path d="M12 3.5v11.5"/><path d="m7.8 10.8 4.2 4.2 4.2-4.2"/><path d="M4.5 17.2v1.6a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-1.6"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    minus: svg('<path d="M5 12h14"/>'),
    back: svg('<path d="m10 6 6 6-6 6"/>'),
    chevron: svg('<path d="m14 6-6 6 6 6"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    search: svg('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>'),
    trash: svg('<path d="M4.5 7h15M9.5 7V5.2A1.2 1.2 0 0 1 10.7 4h2.6a1.2 1.2 0 0 1 1.2 1.2V7"/><path d="M6.5 7l.8 12.1A1.9 1.9 0 0 0 9.2 21h5.6a1.9 1.9 0 0 0 1.9-1.9L17.5 7"/>'),
    edit: svg('<path d="M4.5 19.5h4l10-10a2.1 2.1 0 0 0-3-3l-10 10v3Z"/><path d="m14 6 3 3"/>'),
    arrowDown: svg('<path d="M12 4.5v15M12 19.5l-5-5M12 19.5l5-5"/>'),
    arrowUp: svg('<path d="M12 19.5v-15M12 4.5l-5 5M12 4.5l5 5"/>'),
    arrowUpRight: svg('<path d="M7 17 17 7M17 7H9.5M17 7v7.5"/>'),
    alert: svg('<path d="M12 4.5 2.9 20h18.2L12 4.5Z"/><path d="M12 10v4.2M12 17.3v.2"/>'),
    info: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/>'),
    download: svg('<path d="M12 3.8v11"/><path d="m7.8 10.6 4.2 4.2 4.2-4.2"/><path d="M4.5 17v1.8a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V17"/>'),
    upload: svg('<path d="M12 15V4"/><path d="m7.8 8.2 4.2-4.2 4.2 4.2"/><path d="M4.5 17v1.8a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V17"/>'),
    file: svg('<path d="M13.5 3.5H7.2a1.7 1.7 0 0 0-1.7 1.7v13.6a1.7 1.7 0 0 0 1.7 1.7h9.6a1.7 1.7 0 0 0 1.7-1.7V8.5l-5-5Z"/><path d="M13.5 3.5v5h5"/>'),
    check: svg('<path d="m5 12.5 4.5 4.5L19 7"/>'),
    box: svg('<path d="M12 3.5 20 7.7v8.6L12 20.5 4 16.3V7.7l8-4.2Z"/><path d="M4 7.7 12 12l8-4.3M12 12v8.5"/>'),
    tag: svg('<path d="M11.2 3.8H19a1.2 1.2 0 0 1 1.2 1.2v7.8a1.6 1.6 0 0 1-.5 1.1l-6.5 6.5a1.6 1.6 0 0 1-2.3 0l-6.3-6.3a1.6 1.6 0 0 1 0-2.3l6.5-6.5a1.6 1.6 0 0 1 1.1-.5Z"/><path d="M16 8.2v.2"/>'),
    trend: svg('<path d="M4 16.5 9 11l3.4 3.4L20 6.8"/><path d="M15.4 6.8H20v4.6"/>'),
    layers: svg('<path d="m12 3.6 8.4 4.2L12 12 3.6 7.8 12 3.6Z"/><path d="m3.6 12 8.4 4.2L20.4 12"/><path d="m3.6 16.2 8.4 4.2 8.4-4.2"/>'),
    phone: svg('<path d="M7.5 3.8h3l1.4 3.6-2 1.4a10 10 0 0 0 5.3 5.3l1.4-2 3.6 1.4v3a2 2 0 0 1-2.2 2A16.4 16.4 0 0 1 5.5 6a2 2 0 0 1 2-2.2Z"/>'),
    spark: svg('<path d="M12 3.5v3M12 17.5v3M4.6 12h3M16.4 12h3M6.8 6.8l2.1 2.1M15.1 15.1l2.1 2.1M17.2 6.8l-2.1 2.1M8.9 15.1l-2.1 2.1"/>'),
    eye: svg('<path d="M2.8 12S6.4 5.8 12 5.8 21.2 12 21.2 12 17.6 18.2 12 18.2 2.8 12 2.8 12Z"/><circle cx="12" cy="12" r="2.6"/>'),
    grid: svg('<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/>')
  };

  /* ---------------- نصوص وأرقام ---------------- */

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var nf0 = new Intl.NumberFormat('en-EG', { maximumFractionDigits: 0 });
  var nf2 = new Intl.NumberFormat('en-EG', { maximumFractionDigits: 2 });
  var dfLong = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' });
  var dfFull = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
  var dfWeek = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long' });

  function fmtInt(n) { return nf0.format(Number(n) || 0); }

  function fmtMoney(n) {
    var v = Number(n);
    if (n === null || n === undefined || n === '' || !isFinite(v) || v === 0) return '—';
    return (Math.abs(v % 1) > 0.0001 ? nf2 : nf0).format(v) + ' ج.م';
  }

  /* زي fmtMoney بس بتكتب صفر بدل الشرطة، للإجماليات */
  function fmtMoney0(n) {
    var v = Number(n) || 0;
    return (Math.abs(v % 1) > 0.0001 ? nf2 : nf0).format(v) + ' ج.م';
  }

  function fmtNum(n) {
    var v = Number(n) || 0;
    return (Math.abs(v % 1) > 0.0001 ? nf2 : nf0).format(v);
  }

  function fmtPct(n) {
    if (n === null || n === undefined || !isFinite(n)) return '—';
    return (Math.round(n * 10) / 10).toString() + '٪';
  }

  function parseDate(iso) {
    if (!iso) return null;
    var parts = String(iso).slice(0, 10).split('-');
    if (parts.length !== 3) return null;
    return new Date(+parts[0], +parts[1] - 1, +parts[2]);
  }

  function fmtDate(iso) {
    var d = parseDate(iso);
    if (!d) return '';
    return dfLong.format(d);
  }

  function fmtDateFull(iso) {
    var d = parseDate(iso);
    return d ? dfFull.format(d) : '';
  }

  function daysAgo(iso) {
    var d = parseDate(iso);
    if (!d) return null;
    var t = new Date();
    t.setHours(0, 0, 0, 0);
    return Math.round((t - d) / 86400000);
  }

  function dayLabel(iso) {
    var n = daysAgo(iso);
    if (n === 0) return 'النهاردة';
    if (n === 1) return 'امبارح';
    if (n === null) return '';
    if (n > 1 && n < 7) return dfWeek.format(parseDate(iso)) + ' · ' + fmtDate(iso);
    return fmtDate(iso);
  }

  /* ---------------- تنبيه عائم ---------------- */
  var toastTimer = null;
  function toast(msg, kind) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.style.background = kind === 'error' ? '#9C3A31' : (kind === 'ok' ? '#2F5540' : '#1A1713');
    el.hidden = false;
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = '';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, kind === 'error' ? 3600 : 2200);
  }

  function haptic(ms) {
    if (navigator.vibrate) { try { navigator.vibrate(ms || 8); } catch (e) {} }
  }

  /* ---------------- شيت سفلي ---------------- */
  var openSheet = null;

  function sheet(opts) {
    closeSheet();
    var root = document.getElementById('sheet-root');
    var backdrop = document.createElement('div');
    backdrop.className = 'backdrop';

    var el = document.createElement('div');
    el.className = 'sheet' + (opts.full ? ' sheet-full' : '');
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML =
      '<div class="sheet-grab"></div>' +
      '<div class="sheet-head">' +
        '<div class="sheet-title">' + esc(opts.title || '') + '</div>' +
        '<button class="sheet-close" type="button" aria-label="إغلاق">' + I.close + '</button>' +
      '</div>' +
      '<div class="sheet-body">' + (opts.body || '') + '</div>' +
      (opts.foot ? '<div class="sheet-foot">' + opts.foot + '</div>' : '');

    root.appendChild(backdrop);
    root.appendChild(el);

    var handle = {
      el: el,
      body: el.querySelector('.sheet-body'),
      foot: el.querySelector('.sheet-foot'),
      close: function () { closeSheet(); if (opts.onClose) opts.onClose(); }
    };

    backdrop.addEventListener('click', function () { handle.close(); });
    el.querySelector('.sheet-close').addEventListener('click', function () { handle.close(); });

    document.body.style.overflow = 'hidden';
    openSheet = { el: el, backdrop: backdrop, onClose: opts.onClose };

    if (opts.onMount) opts.onMount(handle);
    return handle;
  }

  function closeSheet() {
    if (!openSheet) return;
    var root = document.getElementById('sheet-root');
    root.innerHTML = '';
    document.body.style.overflow = '';
    var cb = openSheet.onClose;
    openSheet = null;
    if (cb) cb();
  }

  function isSheetOpen() { return !!openSheet; }

  /* تأكيد */
  function confirmDialog(opts) {
    return new Promise(function (resolve) {
      var h = sheet({
        title: opts.title || 'متأكد؟',
        body: '<p class="small muted" style="margin-bottom:4px">' + (opts.body || '') + '</p>',
        foot: '<div class="flex" style="gap:10px">' +
          '<button class="btn btn-ghost grow" data-act="no" type="button">' + esc(opts.cancel || 'إلغاء') + '</button>' +
          '<button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + ' grow" data-act="yes" type="button">' +
            esc(opts.ok || 'تأكيد') + '</button>' +
          '</div>',
        onClose: function () { resolve(false); }
      });
      h.foot.querySelector('[data-act="no"]').addEventListener('click', function () { h.close(); });
      h.foot.querySelector('[data-act="yes"]').addEventListener('click', function () {
        openSheet = null; /* من غير استدعاء onClose */
        var root = document.getElementById('sheet-root');
        root.innerHTML = '';
        document.body.style.overflow = '';
        resolve(true);
      });
    });
  }

  /* ---------------- تنزيل ملف ---------------- */
  function download(filename, content, mime) {
    var blob = content instanceof Blob ? content : new Blob([content], { type: mime || 'application/octet-stream' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1500);
  }

  function stamp() {
    var d = new Date();
    var p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes());
  }

  window.UI = {
    I: I, esc: esc,
    fmtInt: fmtInt, fmtMoney: fmtMoney, fmtMoney0: fmtMoney0, fmtNum: fmtNum, fmtPct: fmtPct,
    fmtDate: fmtDate, fmtDateFull: fmtDateFull, dayLabel: dayLabel, daysAgo: daysAgo, parseDate: parseDate,
    toast: toast, haptic: haptic,
    sheet: sheet, closeSheet: closeSheet, isSheetOpen: isSheetOpen, confirm: confirmDialog,
    download: download, stamp: stamp
  };
})();
