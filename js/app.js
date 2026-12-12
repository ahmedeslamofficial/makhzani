/* مخزني — التنقل وتشغيل التطبيق */
(function () {
  'use strict';

  var TABS = [
    { id: 'home',      hash: '#/home',      label: 'الرئيسية', icon: 'home' },
    { id: 'products',  hash: '#/products',  label: 'الأصناف',  icon: 'hanger' },
    { id: 'movements', hash: '#/movements', label: 'الحركة',   icon: 'swap' },
    { id: 'workshop',  hash: '#/workshop',  label: 'الورشة',   icon: 'scissors' },
    { id: 'backup',    hash: '#/backup',    label: 'النسخ',    icon: 'save' }
  ];

  var App = {
    current: null,
    filters: { products: { q: '', cat: '' }, movements: { type: 'all' }, workshop: { tab: 'open' } }
  };

  function parseHash() {
    var h = (location.hash || '#/home').replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean);
    var name = parts[0] || 'home';
    return { name: name, arg: parts[1] || null };
  }

  function go(hash) {
    if (location.hash === hash) { render(); return; }
    location.hash = hash;
  }

  function renderTabbar(active) {
    var el = document.getElementById('tabbar');
    el.innerHTML = '<div class="tabbar-inner">' + TABS.map(function (t) {
      var on = t.id === active;
      return '<a class="tab" href="' + t.hash + '"' + (on ? ' aria-current="page"' : '') + '>' +
        UI.I[t.icon] + '<span>' + t.label + '</span></a>';
    }).join('') + '</div>';
  }

  function appbarHTML(opt) {
    var html = '';
    if (opt.back) {
      html += '<button class="appbar-btn" type="button" data-back aria-label="رجوع">' + UI.I.back + '</button>';
    }
    html += '<div class="appbar-title">' + opt.title +
      (opt.sub ? '<div class="appbar-sub">' + opt.sub + '</div>' : '') + '</div>';
    if (opt.actions) html += '<div class="appbar-actions">' + opt.actions + '</div>';
    return html;
  }

  function renderAppbar(opt) {
    var el = document.getElementById('appbar');
    el.innerHTML = appbarHTML(opt);
    el.classList.toggle('scrolled', window.scrollY > 4);
    var back = el.querySelector('[data-back]');
    if (back) {
      back.addEventListener('click', function () {
        if (history.length > 1) history.back();
        else go('#/home');
      });
    }
    if (opt.onMount) opt.onMount(el);
  }

  var lastKey = null;

  function render() {
    var r = parseHash();
    var screenFn;
    var activeTab = r.name;

    if (r.name === 'product') { screenFn = Screens.product; }
    else if (r.name === 'products') { screenFn = Screens.products; }
    else if (r.name === 'movements') { screenFn = Screens.movements; }
    else if (r.name === 'workshop') { screenFn = Screens.workshop; }
    else if (r.name === 'backup') { screenFn = Screens.backup; }
    else { screenFn = Screens.home; activeTab = 'home'; }

    var view = document.getElementById('view');
    var out = screenFn(r.arg);
    if (!out) { go('#/home'); return; }

    renderAppbar(out.appbar || { title: 'مخزني' });
    view.innerHTML = out.html;
    view.classList.remove('view-enter');
    void view.offsetWidth;
    view.classList.add('view-enter');
    renderTabbar(activeTab);

    if (out.mount) out.mount(view);
    App.current = r;
    window.scrollTo(0, 0);
  }

  function refresh() { render(); }

  /* أي عنصر عليه data-go بيتنقل بيه */
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-go]') : null;
    if (!el) return;
    e.preventDefault();
    go(el.getAttribute('data-go'));
  });

  window.addEventListener('scroll', function () {
    var el = document.getElementById('appbar');
    if (el) el.classList.toggle('scrolled', window.scrollY > 4);
  }, { passive: true });

  window.addEventListener('hashchange', render);

  /* التنزيل والاستيراد من أي مكان في التطبيق */
  function exportJSON() {
    var data = Store.buildBackup();
    UI.download('makhzani-backup-' + UI.stamp() + '.json', JSON.stringify(data, null, 2), 'application/json');
    UI.toast('تم تنزيل ملف النسخة', 'ok');
  }

  function exportCSV() {
    var csv = Store.toCSV();
    UI.download('makhzani-products-' + UI.stamp() + '.csv', csv, 'text/csv;charset=utf-8');
    UI.toast('تم تنزيل ملف الأصناف', 'ok');
  }

  function importJSON(file) {
    var reader = new FileReader();
    reader.onload = function () {
      var obj;
      try { obj = JSON.parse(String(reader.result)); }
      catch (e) {
        UI.toast('الملف مش JSON سليم. بياناتك زي ما هي.', 'error');
        return;
      }

      /* فحص كامل قبل أي لمس للبيانات الحالية */
      var c;
      try { c = Store.validateBackup(obj); }
      catch (e) {
        UI.toast(e.message + ' بياناتك زي ما هي.', 'error');
        return;
      }

      var when = c.exportedAt ? ' (متسجل ' + UI.fmtDateFull(String(c.exportedAt).slice(0, 10)) + ')' : '';
      UI.confirm({
        title: 'استيراد نسخة احتياطية',
        body: 'الملف فيه <b>' + UI.fmtInt(c.products) + '</b> صنف، ' + UI.fmtInt(c.variants) +
          ' مقاس ولون، ' + UI.fmtInt(c.movements) + ' حركة، ' + UI.fmtInt(c.batches) + ' أمر شغل' +
          (c.openPieces ? ' (منها ' + UI.fmtInt(c.openPieces) + ' قطعة عند الورش)' : '') + when + '.' +
          '<br><br>هيتم استبدال كل البيانات اللي على الجهاز. اعمل نسخة من الحالي الأول لو مش متأكد.',
        ok: 'استورد واستبدل',
        danger: true
      }).then(function (yes) {
        if (!yes) return;
        Store.applyBackup(obj).then(function (res) {
          UI.toast('تم الاستيراد: ' + res.products + ' صنف و' + res.movements + ' حركة', 'ok');
          render();
        }).catch(function (e) {
          UI.toast(e.message || 'فشل الاستيراد. بياناتك زي ما هي.', 'error');
        });
      });
    };
    reader.onerror = function () { UI.toast('مش عارف أقرا الملف', 'error'); };
    reader.readAsText(file);
  }

  function pickFile() {
    var inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'application/json,.json';
    inp.addEventListener('change', function () {
      if (inp.files && inp.files[0]) importJSON(inp.files[0]);
    });
    inp.click();
  }

  /* خدمة العمل أوفلاين */
  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol === 'file:') return;
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      reg.addEventListener('updatefound', function () {
        var nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', function () {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            UI.toast('في تحديث جديد، اقفل التطبيق وافتحه تاني');
          }
        });
      });
    }).catch(function () { /* لو فشل التطبيق بيفضل شغال */ });
  }

  function boot() {
    Store.init().then(function () {
      render();
      var b = document.getElementById('boot');
      b.classList.add('hide');
      setTimeout(function () { b.remove(); }, 400);
      registerSW();
    }).catch(function (e) {
      var b = document.getElementById('boot');
      if (b) b.innerHTML = '<p class="boot-text">مش قادر أفتح قاعدة البيانات.<br>جرّب تقفل التطبيق وتفتحه تاني.</p>';
      console.error(e);
    });
  }

  App.go = go;
  App.render = render;
  App.refresh = refresh;
  App.exportJSON = exportJSON;
  App.exportCSV = exportCSV;
  App.pickFile = pickFile;
  App.TABS = TABS;
  window.App = App;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
