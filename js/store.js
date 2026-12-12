/* مخزني — منطق التشغيل: الأصناف، الحركة، الورشة، الحسابات، النسخ الاحتياطي */
(function () {
  'use strict';

  var uid = function () {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
  };

  var S = {
    products: [],
    variants: [],
    movements: [],
    workshops: [],
    batches: [],
    settings: { lowStock: 3, demo: false }
  };

  var TYPES = {
    in:        { label: 'استلام من الإنتاج', short: 'استلام',  dir: 1,  kind: 'in'  },
    wholesale: { label: 'بيع جملة',          short: 'جملة',    dir: -1, kind: 'out' },
    retail:    { label: 'بيع تجزئة',          short: 'تجزئة',   dir: -1, kind: 'out' },
    adjust:    { label: 'تسوية جرد',          short: 'تسوية',   dir: 1,  kind: 'adj' },
    damage:    { label: 'تلف أو فاقد',        short: 'تلف',     dir: -1, kind: 'dmg' }
  };

  function num(v) {
    if (v === null || v === undefined || v === '') return 0;
    var n = typeof v === 'number' ? v : parseFloat(String(v).replace(/[^\d.\-]/g, ''));
    return isFinite(n) ? n : 0;
  }

  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

  /* ---------------- تحميل ---------------- */

  async function init() {
    var all = await Promise.all([
      DB.getAll('products'), DB.getAll('variants'), DB.getAll('movements'),
      DB.getAll('workshops'), DB.getAll('batches'), DB.get('meta', 'settings')
    ]);
    S.products = all[0] || [];
    S.variants = all[1] || [];
    S.movements = all[2] || [];
    S.workshops = all[3] || [];
    S.batches = all[4] || [];
    if (all[5] && all[5].v) S.settings = Object.assign({ lowStock: 3, demo: false }, all[5].v);
    return S;
  }

  function saveSettings() {
    return DB.put('meta', { k: 'settings', v: S.settings });
  }

  /* ---------------- استعلامات ---------------- */

  function productById(id) { return S.products.find(function (p) { return p.id === id; }); }
  function variantById(id) { return S.variants.find(function (v) { return v.id === id; }); }
  function variantsOf(pid) { return S.variants.filter(function (v) { return v.productId === pid; }); }
  function workshopById(id) { return S.workshops.find(function (w) { return w.id === id; }); }

  function piecesOf(pid) {
    return variantsOf(pid).reduce(function (a, v) { return a + (v.stock || 0); }, 0);
  }

  function margin(product, basis) {
    var price = basis === 'wholesale' ? num(product.wholesale) : num(product.retail);
    var cost = num(product.cost);
    if (!price) return null;
    return {
      profit: round2(price - cost),
      pct: round2(((price - cost) / price) * 100)
    };
  }

  function variantLabel(v) {
    return v.size + ' · ' + v.color;
  }

  /* ---------------- الأصناف ---------------- */

  async function createProduct(input) {
    var now = new Date().toISOString();
    var p = {
      id: uid(),
      name: String(input.name || '').trim(),
      category: String(input.category || '').trim(),
      sizes: input.sizes.slice(),
      colors: input.colors.map(function (c) { return { name: c.name, hex: c.hex }; }),
      cost: num(input.cost),
      wholesale: num(input.wholesale),
      retail: num(input.retail),
      note: String(input.note || '').trim(),
      createdAt: now,
      updatedAt: now
    };
    if (!p.name) throw new Error('اكتب اسم الصنف');
    if (!p.sizes.length) throw new Error('اختار مقاس واحد على الأقل');
    if (!p.colors.length) throw new Error('اختار لون واحد على الأقل');

    var variants = [];
    p.sizes.forEach(function (size) {
      p.colors.forEach(function (c) {
        variants.push({
          id: uid(), productId: p.id, size: size, color: c.name, hex: c.hex, stock: 0
        });
      });
    });

    await DB.put('products', p);
    await DB.putMany('variants', variants);
    S.products.push(p);
    S.variants = S.variants.concat(variants);
    return p;
  }

  async function updateProduct(id, patch, sizeOps, colorOps) {
    var p = productById(id);
    if (!p) throw new Error('الصنف مش موجود');

    var sizes = p.sizes.slice();
    var colors = p.colors.map(function (c) { return { name: c.name, hex: c.hex }; });

    (sizeOps && sizeOps.remove || []).forEach(function (s) {
      var vs = variantsOf(id).filter(function (v) { return v.size === s; });
      var blocked = vs.some(function (v) {
        return (v.stock || 0) !== 0 ||
          S.movements.some(function (m) { return m.variantId === v.id; });
      });
      if (blocked) throw new Error('مش ممكن تشيل مقاس "' + s + '" عليه رصيد أو حركات');
      sizes = sizes.filter(function (x) { return x !== s; });
    });
    (colorOps && colorOps.remove || []).forEach(function (cname) {
      var vs = variantsOf(id).filter(function (v) { return v.color === cname; });
      var blocked = vs.some(function (v) {
        return (v.stock || 0) !== 0 ||
          S.movements.some(function (m) { return m.variantId === v.id; });
      });
      if (blocked) throw new Error('مش ممكن تشيل لون "' + cname + '" عليه رصيد أو حركات');
      colors = colors.filter(function (c) { return c.name !== cname; });
    });

    (sizeOps && sizeOps.add || []).forEach(function (s) {
      if (sizes.indexOf(s) === -1) sizes.push(s);
    });
    (colorOps && colorOps.add || []).forEach(function (c) {
      if (!colors.some(function (x) { return x.name === c.name; })) {
        colors.push({ name: c.name, hex: c.hex });
      }
    });

    Object.assign(p, patch, {
      sizes: sizes,
      colors: colors,
      cost: patch.cost !== undefined ? num(patch.cost) : p.cost,
      wholesale: patch.wholesale !== undefined ? num(patch.wholesale) : p.wholesale,
      retail: patch.retail !== undefined ? num(patch.retail) : p.retail,
      updatedAt: new Date().toISOString()
    });

    /* إنشاء المتغيرات الناقصة */
    var existing = variantsOf(id);
    var fresh = [];
    sizes.forEach(function (size) {
      colors.forEach(function (c) {
        var found = existing.some(function (v) { return v.size === size && v.color === c.name; });
        if (!found) fresh.push({ id: uid(), productId: id, size: size, color: c.name, hex: c.hex, stock: 0 });
      });
    });

    /* مسح المتغيرات اللي اتشالت */
    var gone = existing.filter(function (v) {
      return sizes.indexOf(v.size) === -1 || !colors.some(function (c) { return c.name === v.color; });
    });

    /* تحديث اللون في المتغيرات الموجودة لو اتغير الكود */
    var touched = existing.filter(function (v) {
      var c = colors.find(function (x) { return x.name === v.color; });
      if (c && c.hex !== v.hex) { v.hex = c.hex; return true; }
      return false;
    });

    await DB.put('products', p);
    if (fresh.length) await DB.putMany('variants', fresh);
    if (gone.length) await DB.delMany('variants', gone.map(function (v) { return v.id; }));
    if (touched.length) await DB.putMany('variants', touched);

    S.variants = S.variants.filter(function (v) { return v.productId !== id; }).concat(existing, fresh);
    return p;
  }

  async function deleteProduct(id) {
    var vs = variantsOf(id);
    await DB.delMany('variants', vs.map(function (v) { return v.id; }));
    var ms = S.movements.filter(function (m) { return m.productId === id; });
    await DB.delMany('movements', ms.map(function (m) { return m.id; }));
    var bs = S.batches.filter(function (b) { return b.productId === id; });
    await DB.delMany('batches', bs.map(function (b) { return b.id; }));
    await DB.del('products', id);

    S.products = S.products.filter(function (p) { return p.id !== id; });
    S.variants = S.variants.filter(function (v) { return v.productId !== id; });
    S.movements = S.movements.filter(function (m) { return m.productId !== id; });
    S.batches = S.batches.filter(function (b) { return b.productId !== id; });
  }

  /* ---------------- الحركة ---------------- */

  function deltaFor(type, dir, qty) {
    var t = TYPES[type];
    if (!t) return 0;
    var sign = t.dir;
    if (type === 'adjust') sign = dir === 'out' ? -1 : 1;
    return sign * Math.abs(qty);
  }

  async function recordMovement(input) {
    var v = variantById(input.variantId);
    if (!v) throw new Error('اختار المقاس واللون');
    var qty = Math.abs(Math.round(num(input.qty)));
    if (!qty) throw new Error('اكتب كمية أكبر من صفر');

    var delta = deltaFor(input.type, input.dir, qty);
    var m = {
      id: uid(),
      productId: input.productId,
      variantId: v.id,
      size: v.size,
      color: v.color,
      type: input.type,
      dir: input.type === 'adjust' ? (input.dir === 'out' ? 'out' : 'in') : (delta > 0 ? 'in' : 'out'),
      qty: qty,
      delta: delta,
      note: String(input.note || '').trim(),
      date: input.date || todayISO(),
      createdAt: new Date().toISOString()
    };

    v.stock = (v.stock || 0) + delta;
    await DB.put('variants', v);
    await DB.put('movements', m);
    S.movements.push(m);
    return m;
  }

  async function deleteMovement(id) {
    var m = S.movements.find(function (x) { return x.id === id; });
    if (!m) return;
    var v = variantById(m.variantId);
    if (v) {
      v.stock = (v.stock || 0) - m.delta;
      await DB.put('variants', v);
    }
    await DB.del('movements', id);
    S.movements = S.movements.filter(function (x) { return x.id !== id; });
  }

  function movementsOf(pid) {
    return S.movements
      .filter(function (m) { return m.productId === pid; })
      .sort(sortMovements);
  }

  function sortMovements(a, b) {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return (b.createdAt || '').localeCompare(a.createdAt || '');
  }

  function allMovements() { return S.movements.slice().sort(sortMovements); }

  /* ---------------- الورشة ---------------- */

  async function createWorkshop(input) {
    var w = {
      id: uid(),
      name: String(input.name || '').trim(),
      phone: String(input.phone || '').trim(),
      note: String(input.note || '').trim(),
      createdAt: new Date().toISOString()
    };
    if (!w.name) throw new Error('اكتب اسم الورشة');
    await DB.put('workshops', w);
    S.workshops.push(w);
    return w;
  }

  async function deleteWorkshop(id) {
    var open = S.batches.filter(function (b) { return b.workshopId === id && !b.closed; });
    if (open.length) throw new Error('في شغل لسه عند الورشة. اقفله الأول.');
    var bs = S.batches.filter(function (b) { return b.workshopId === id; });
    await DB.delMany('batches', bs.map(function (b) { return b.id; }));
    await DB.del('workshops', id);
    S.workshops = S.workshops.filter(function (w) { return w.id !== id; });
    S.batches = S.batches.filter(function (b) { return b.workshopId !== id; });
  }

  async function createBatch(input) {
    var b = {
      id: uid(),
      workshopId: input.workshopId,
      productId: input.productId || null,
      modelName: String(input.modelName || '').trim(),
      color: String(input.color || '').trim(),
      size: String(input.size || '').trim(),
      qtySent: Math.abs(Math.round(num(input.qtySent))),
      qtyReturned: 0,
      dateSent: input.dateSent || todayISO(),
      dateReturned: null,
      note: String(input.note || '').trim(),
      closed: false,
      createdAt: new Date().toISOString()
    };
    if (!b.workshopId) throw new Error('اختار الورشة');
    if (!b.modelName) throw new Error('اكتب الموديل');
    if (!b.qtySent) throw new Error('اكتب الكمية المرسلة');
    await DB.put('batches', b);
    S.batches.push(b);
    return b;
  }

  /* استلام من الورشة: بيسجل الكمية اللي رجعت، ويزوّد المخزون لو الصنف مربوط بمقاس ولون */
  async function receiveBatch(batchId, qtyReturned, date, variantId, addToStock) {
    var b = S.batches.find(function (x) { return x.id === batchId; });
    if (!b) throw new Error('الأمر مش موجود');
    var q = Math.abs(Math.round(num(qtyReturned)));
    var outstanding = b.qtySent - b.qtyReturned;
    if (!q) throw new Error('اكتب الكمية اللي رجعت');
    if (q > outstanding) throw new Error('الكمية أكبر من المتوقع عند الورشة (' + outstanding + ')');

    b.qtyReturned += q;
    b.dateReturned = date || todayISO();
    b.closed = b.qtyReturned >= b.qtySent;

    if (addToStock && variantId) {
      await recordMovement({
        productId: b.productId,
        variantId: variantId,
        type: 'in',
        qty: q,
        note: 'استلام من ' + (workshopById(b.workshopId) || {}).name,
        date: date || todayISO()
      });
    }
    await DB.put('batches', b);
    return b;
  }

  async function deleteBatch(id) {
    await DB.del('batches', id);
    S.batches = S.batches.filter(function (b) { return b.id !== id; });
  }

  function outstandingOf(workshopId) {
    return S.batches
      .filter(function (b) { return b.workshopId === workshopId && !b.closed; })
      .reduce(function (a, b) { return a + (b.qtySent - b.qtyReturned); }, 0);
  }

  function openBatches() {
    return S.batches.filter(function (b) { return !b.closed; })
      .sort(function (a, b) { return a.dateSent < b.dateSent ? 1 : -1; });
  }

  /* ---------------- لوحة الأرقام ---------------- */

  function totals() {
    var pieces = 0, cost = 0, retail = 0;
    S.variants.forEach(function (v) {
      var p = productById(v.productId);
      var st = v.stock || 0;
      pieces += st;
      if (p) { cost += st * num(p.cost); retail += st * num(p.retail); }
    });
    return {
      pieces: pieces,
      cost: round2(cost),
      retail: round2(retail),
      styles: S.products.length,
      variants: S.variants.length,
      workshops: S.workshops.length,
      outAtWorkshop: openBatches().reduce(function (a, b) { return a + (b.qtySent - b.qtyReturned); }, 0)
    };
  }

  function lowStock() {
    var th = num(S.settings.lowStock) || 3;
    var out = [];
    S.variants.forEach(function (v) {
      if ((v.stock || 0) <= th) {
        var p = productById(v.productId);
        if (!p) return;
        out.push({ variant: v, product: p, stock: v.stock || 0, threshold: th });
      }
    });
    out.sort(function (a, b) {
      if (a.stock !== b.stock) return a.stock - b.stock;
      return a.product.name.localeCompare(b.product.name, 'ar');
    });
    return out;
  }

  function bestMargins(limit) {
    return S.products
      .map(function (p) { return { product: p, m: margin(p, 'retail') }; })
      .filter(function (x) { return x.m && x.m.pct !== null; })
      .sort(function (a, b) { return b.m.pct - a.m.pct; })
      .slice(0, limit || 5);
  }

  function categories() {
    var set = {};
    S.products.forEach(function (p) { if (p.category) set[p.category] = true; });
    return Object.keys(set).sort(function (a, b) { return a.localeCompare(b, 'ar'); });
  }

  /* ---------------- نسخ احتياطي ---------------- */

  function todayISO() {
    var d = new Date();
    var off = d.getTimezoneOffset();
    var local = new Date(d.getTime() - off * 60000);
    return local.toISOString().slice(0, 10);
  }

  function buildBackup() {
    return {
      app: 'makhzani',
      version: 1,
      exportedAt: new Date().toISOString(),
      counts: {
        products: S.products.length,
        variants: S.variants.length,
        movements: S.movements.length,
        workshops: S.workshops.length,
        batches: S.batches.length
      },
      data: {
        products: S.products,
        variants: S.variants,
        movements: S.movements,
        workshops: S.workshops,
        batches: S.batches,
        settings: S.settings
      }
    };
  }

  /* بيتأكد إن الملف سليم بالكامل قبل أي مسح. لو فيه أي مشكلة بيرمي خطأ بالعربي،
     والبيانات الحالية بتفضل زي ما هي. */
  function validateBackup(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
      throw new Error('الملف مش صالح.');
    }
    var d = obj.data || obj;
    if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('الملف مش صالح.');
    if (!Array.isArray(d.products)) throw new Error('الملف مش نسخة من مخزني: مفيش قائمة أصناف.');
    if (!d.products.length) throw new Error('الملف فيه صفر أصناف. مش هيمسح بياناتك.');
    if (!Array.isArray(d.variants)) throw new Error('الملف ناقص: مفيش مقاسات وألوان.');
    if (d.movements && !Array.isArray(d.movements)) throw new Error('الملف ناقص: الحركات مش سليمة.');
    if (d.workshops && !Array.isArray(d.workshops)) throw new Error('الملف ناقص: الورش مش سليمة.');
    if (d.batches && !Array.isArray(d.batches)) throw new Error('الملف ناقص: أوامر الورش مش سليمة.');

    var pids = {}, vids = {}, wids = {};
    d.products.forEach(function (p, i) {
      if (!p || typeof p !== 'object') throw new Error('صنف رقم ' + (i + 1) + ' مش سليم.');
      if (!p.id || !p.name) throw new Error('صنف رقم ' + (i + 1) + ' ناقص الاسم أو الكود.');
      if (pids[p.id]) throw new Error('في صنفين بنفس الكود: ' + p.name);
      if (!Array.isArray(p.sizes) || !p.sizes.length) throw new Error('الصنف "' + p.name + '" مفيش له مقاسات.');
      if (!Array.isArray(p.colors) || !p.colors.length) throw new Error('الصنف "' + p.name + '" مفيش له ألوان.');
      p.colors.forEach(function (c) {
        if (!c || typeof c !== 'object' || !c.name) throw new Error('في لون مش سليم في الصنف "' + p.name + '".');
      });
      pids[p.id] = true;
    });

    d.variants.forEach(function (v, i) {
      if (!v || !v.id) throw new Error('مقاس رقم ' + (i + 1) + ' مش سليم.');
      if (!pids[v.productId]) throw new Error('في مقاس مربوط بصنف مش موجود.');
      if (vids[v.id]) throw new Error('في مقاسين بنفس الكود.');
      vids[v.id] = true;
    });

    (d.movements || []).forEach(function (m, i) {
      if (!m || !m.id) throw new Error('حركة رقم ' + (i + 1) + ' مش سليمة.');
      if (!m.variantId || !vids[m.variantId]) throw new Error('حركة رقم ' + (i + 1) + ' مربوطة بمقاس مش موجود.');
      if (!TYPES[m.type]) throw new Error('حركة رقم ' + (i + 1) + ' نوعها مش معروف.');
      if (typeof m.delta !== 'number' || !isFinite(m.delta)) throw new Error('حركة رقم ' + (i + 1) + ' مالهاش كمية.');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(m.date || ''))) throw new Error('حركة رقم ' + (i + 1) + ' تاريخها مش سليم.');
    });

    (d.workshops || []).forEach(function (w, i) {
      if (!w || !w.id || !w.name) throw new Error('ورشة رقم ' + (i + 1) + ' ناقصة الاسم.');
      wids[w.id] = true;
    });

    (d.batches || []).forEach(function (b, i) {
      if (!b || !b.id) throw new Error('أمر شغل رقم ' + (i + 1) + ' مش سليم.');
      if (!wids[b.workshopId]) throw new Error('أمر شغل رقم ' + (i + 1) + ' مربوط بورشة مش موجودة.');
      if (typeof b.qtySent !== 'number' || b.qtySent <= 0) throw new Error('أمر شغل رقم ' + (i + 1) + ' كميته مش سليمة.');
    });

    return {
      products: d.products.length,
      variants: d.variants.length,
      movements: (d.movements || []).length,
      workshops: (d.workshops || []).length,
      batches: (d.batches || []).length,
      openPieces: (d.batches || []).reduce(function (a, b) {
        return a + Math.max(0, (b.qtySent || 0) - (b.qtyReturned || 0));
      }, 0),
      exportedAt: obj.exportedAt || null
    };
  }

  async function applyBackup(obj) {
    var counts = validateBackup(obj); /* بيرمي خطأ قبل أي مسح */
    var d = obj.data || obj;

    await DB.clearAll();
    await DB.putMany('products', d.products || []);
    await DB.putMany('variants', d.variants || []);
    await DB.putMany('movements', d.movements || []);
    await DB.putMany('workshops', d.workshops || []);
    await DB.putMany('batches', d.batches || []);
    var settings = Object.assign({ lowStock: 3, demo: false }, d.settings || {});
    await DB.put('meta', { k: 'settings', v: settings });

    await init();
    return {
      products: S.products.length,
      variants: S.variants.length,
      movements: S.movements.length,
      workshops: S.workshops.length,
      batches: S.batches.length,
      openPieces: counts.openPieces
    };
  }

  function csvCell(v) {
    var s = v === null || v === undefined ? '' : String(v);
    if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function toCSV() {
    var head = ['الصنف', 'الفئة', 'المقاس', 'اللون', 'الكمية في المخزن',
      'التكلفة', 'سعر الجملة', 'سعر التجزئة', 'ربح القطعة (تجزئة)', 'هامش التجزئة %', 'قيمة المخزون بالتكلفة'];
    var lines = [head.map(csvCell).join(',')];
    S.products.forEach(function (p) {
      variantsOf(p.id)
        .sort(function (a, b) {
          return (a.size || '').localeCompare(b.size || '') || (a.color || '').localeCompare(b.color || '', 'ar');
        })
        .forEach(function (v) {
          var m = margin(p, 'retail');
          lines.push([
            p.name, p.category, v.size, v.color, v.stock || 0,
            num(p.cost), num(p.wholesale), num(p.retail),
            m ? m.profit : '', m ? m.pct : '',
            round2((v.stock || 0) * num(p.cost))
          ].map(csvCell).join(','));
        });
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  async function wipe() {
    await DB.clearAll();
    S.products = []; S.variants = []; S.movements = []; S.workshops = []; S.batches = [];
    S.settings = { lowStock: S.settings.lowStock || 3, demo: false };
    await saveSettings();
  }

  async function loadDemo() {
    var demo = window.buildDemo();
    await DB.clearAll();
    await DB.putMany('products', demo.products);
    await DB.putMany('variants', demo.variants);
    await DB.putMany('movements', demo.movements);
    await DB.putMany('workshops', demo.workshops);
    await DB.putMany('batches', demo.batches);
    S.settings = { lowStock: 3, demo: true };
    await DB.put('meta', { k: 'settings', v: S.settings });
    await init();
  }

  async function setSetting(k, v) {
    S.settings[k] = v;
    await saveSettings();
  }

  window.Store = {
    S: S, TYPES: TYPES,
    init: init,
    num: num, round2: round2, uid: uid,
    productById: productById, variantById: variantById, variantsOf: variantsOf,
    workshopById: workshopById, piecesOf: piecesOf, margin: margin, variantLabel: variantLabel,
    createProduct: createProduct, updateProduct: updateProduct, deleteProduct: deleteProduct,
    recordMovement: recordMovement, deleteMovement: deleteMovement,
    movementsOf: movementsOf, allMovements: allMovements, deltaFor: deltaFor,
    createWorkshop: createWorkshop, deleteWorkshop: deleteWorkshop,
    createBatch: createBatch, receiveBatch: receiveBatch, deleteBatch: deleteBatch,
    outstandingOf: outstandingOf, openBatches: openBatches,
    totals: totals, lowStock: lowStock, bestMargins: bestMargins, categories: categories,
    buildBackup: buildBackup, applyBackup: applyBackup, validateBackup: validateBackup, toCSV: toCSV,
    wipe: wipe, loadDemo: loadDemo, setSetting: setSetting,
    saveSettings: saveSettings, todayISO: todayISO
  };
})();
