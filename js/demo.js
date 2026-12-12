/* مخزني — بيانات تجريبية
   أرقام وأسماء للعرض فقط، مش أسعار حقيقية. */
(function () {
  'use strict';

  function iso(daysAgo) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - daysAgo);
    var off = d.getTimezoneOffset();
    return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
  }

  function isoStamp(daysAgo, minutes) {
    var d = new Date();
    d.setHours(10, 0, 0, 0);
    d.setDate(d.getDate() - daysAgo);
    d.setMinutes(d.getMinutes() + (minutes || 0));
    return d.toISOString();
  }

  var PALETTE = {
    'أسود': '#1B1B1B', 'أبيض': '#F7F4EC', 'بيج': '#D9C7A9', 'كريمي': '#EFE6D4',
    'رمادي': '#8C8C8C', 'أزرق': '#2F4A66', 'كحلي': '#232C42', 'زيتي': '#55613F',
    'نبيتي': '#6E2233', 'زهري': '#D9A6A6', 'بني': '#6B4A34', 'ذهبي': '#B08A4A'
  };

  function col(name) { return { name: name, hex: PALETTE[name] || '#999999' }; }

  var PRODUCTS = [
    {
      key: 'p1', name: 'عباية كتان', category: 'عبايات',
      sizes: ['S', 'M', 'L'], colors: ['أسود', 'بيج'],
      cost: 320, wholesale: 520, retail: 780,
      plan: {
        'S|أسود': [{ t: 'in', q: 14, ago: 32 }, { t: 'wholesale', q: 4, ago: 18 }, { t: 'retail', q: 3, ago: 6 }],
        'S|بيج':  [{ t: 'in', q: 10, ago: 32 }, { t: 'retail', q: 2, ago: 11 }],
        'M|أسود': [{ t: 'in', q: 18, ago: 30 }, { t: 'wholesale', q: 6, ago: 20 }, { t: 'retail', q: 5, ago: 4 }],
        'M|بيج':  [{ t: 'in', q: 8, ago: 30 }, { t: 'retail', q: 6, ago: 3 }],
        'L|أسود': [{ t: 'in', q: 12, ago: 28 }, { t: 'wholesale', q: 2, ago: 14 }, { t: 'retail', q: 1, ago: 2 }],
        'L|بيج':  [{ t: 'in', q: 6, ago: 28 }, { t: 'retail', q: 6, ago: 9 }]
      }
    },
    {
      key: 'p2', name: 'قميص قطن', category: 'قمصان',
      sizes: ['S', 'M', 'L', 'XL'], colors: ['أبيض', 'أزرق'],
      cost: 185, wholesale: 300, retail: 430,
      plan: {
        'S|أبيض':  [{ t: 'in', q: 20, ago: 26 }, { t: 'retail', q: 4, ago: 7 }],
        'S|أزرق':  [{ t: 'in', q: 12, ago: 26 }, { t: 'retail', q: 3, ago: 12 }],
        'M|أبيض':  [{ t: 'in', q: 25, ago: 25 }, { t: 'wholesale', q: 8, ago: 19 }, { t: 'retail', q: 6, ago: 5 }],
        'M|أزرق':  [{ t: 'in', q: 15, ago: 25 }, { t: 'retail', q: 5, ago: 8 }],
        'L|أبيض':  [{ t: 'in', q: 18, ago: 24 }, { t: 'retail', q: 7, ago: 10 }],
        'L|أزرق':  [{ t: 'in', q: 9, ago: 24 }, { t: 'retail', q: 2, ago: 13 }],
        'XL|أبيض': [{ t: 'in', q: 6, ago: 22 }, { t: 'retail', q: 1, ago: 15 }],
        'XL|أزرق': [{ t: 'in', q: 4, ago: 22 }, { t: 'retail', q: 1, ago: 16 }]
      }
    },
    {
      key: 'p3', name: 'فستان سواريه', category: 'فساتين',
      sizes: ['S', 'M', 'L'], colors: ['نبيتي', 'أسود'],
      cost: 640, wholesale: 980, retail: 1450,
      plan: {
        'S|نبيتي': [{ t: 'in', q: 5, ago: 21 }, { t: 'retail', q: 1, ago: 6 }],
        'S|أسود':  [{ t: 'in', q: 3, ago: 21 }],
        'M|نبيتي': [{ t: 'in', q: 4, ago: 20 }, { t: 'retail', q: 2, ago: 5 }],
        'M|أسود':  [{ t: 'in', q: 2, ago: 20 }],
        'L|نبيتي': [{ t: 'in', q: 3, ago: 19 }, { t: 'retail', q: 1, ago: 4 }],
        'L|أسود':  [{ t: 'in', q: 2, ago: 19 }, { t: 'damage', q: 1, ago: 8, note: 'بقعة في القماش أثناء الكي' }]
      }
    },
    {
      key: 'p4', name: 'طرحة شيفون', category: 'إكسسوار',
      sizes: ['مقاس واحد'], colors: ['بيج', 'أسود', 'زيتي'],
      cost: 45, wholesale: 85, retail: 140,
      plan: {
        'مقاس واحد|بيج':   [{ t: 'in', q: 30, ago: 18 }, { t: 'wholesale', q: 10, ago: 12 }, { t: 'retail', q: 8, ago: 3 }],
        'مقاس واحد|أسود':  [{ t: 'in', q: 24, ago: 18 }, { t: 'retail', q: 10, ago: 7 }],
        'مقاس واحد|زيتي':  [{ t: 'in', q: 12, ago: 18 }, { t: 'retail', q: 2, ago: 2 }]
      }
    },
    {
      key: 'p5', name: 'تونيك مطرز', category: 'مطرزات',
      sizes: ['M', 'L', 'XL'], colors: ['أبيض', 'أزرق'],
      cost: 260, wholesale: 400, retail: 560,
      plan: {
        'M|أبيض':  [{ t: 'in', q: 10, ago: 16 }, { t: 'retail', q: 3, ago: 6 }],
        'M|أزرق':  [{ t: 'in', q: 8, ago: 16 }, { t: 'retail', q: 2, ago: 9 }],
        'L|أبيض':  [{ t: 'in', q: 6, ago: 15 }, { t: 'retail', q: 1, ago: 11 }],
        'L|أزرق':  [{ t: 'in', q: 5, ago: 15 }, { t: 'retail', q: 4, ago: 2 }],
        'XL|أبيض': [{ t: 'in', q: 4, ago: 14 }],
        'XL|أزرق': [{ t: 'in', q: 3, ago: 14 }, { t: 'adjust', q: 1, ago: 1, dir: 'out', note: 'جرد: لقيت واحدة أقل' }]
      }
    }
  ];

  function buildDemo() {
    var products = [], variants = [], movements = [];
    var seq = 0;

    PRODUCTS.forEach(function (spec, pi) {
      var pid = 'demo-p' + (pi + 1);
      products.push({
        id: pid,
        name: spec.name,
        category: spec.category,
        sizes: spec.sizes.slice(),
        colors: spec.colors.map(col),
        cost: spec.cost,
        wholesale: spec.wholesale,
        retail: spec.retail,
        note: '',
        demo: true,
        createdAt: isoStamp(40, pi),
        updatedAt: isoStamp(40, pi)
      });

      spec.sizes.forEach(function (size, si) {
        spec.colors.forEach(function (cname, ci) {
          var vid = 'demo-v' + (pi + 1) + '-' + si + '-' + ci;
          var stock = 0;
          var plan = spec.plan[size + '|' + cname] || [];
          plan.forEach(function (step) {
            seq += 1;
            var sign = step.t === 'in' ? 1 : (step.t === 'adjust' ? (step.dir === 'out' ? -1 : 1) : -1);
            var delta = sign * step.q;
            stock += delta;
            movements.push({
              id: 'demo-m' + seq,
              productId: pid,
              variantId: vid,
              size: size,
              color: cname,
              type: step.t,
              dir: delta > 0 ? 'in' : 'out',
              qty: step.q,
              delta: delta,
              note: step.note || '',
              date: iso(step.ago),
              createdAt: isoStamp(step.ago, seq % 50),
              demo: true
            });
          });
          variants.push({
            id: vid, productId: pid, size: size, color: cname,
            hex: PALETTE[cname] || '#999999', stock: stock, demo: true
          });
        });
      });
    });

    var workshops = [
      { id: 'demo-w1', name: 'ورشة الحاج سيد', phone: '0100 000 0000', note: 'خياطة وتجهيز', createdAt: isoStamp(45, 1), demo: true },
      { id: 'demo-w2', name: 'مصنع النور للتطريز', phone: '0111 000 0000', note: 'تطريز يدوي', createdAt: isoStamp(44, 2), demo: true }
    ];

    var batches = [
      {
        id: 'demo-b1', workshopId: 'demo-w1', productId: 'demo-p1',
        modelName: 'عباية كتان', color: 'أسود', size: 'M',
        qtySent: 12, qtyReturned: 8, dateSent: iso(9), dateReturned: iso(3),
        note: 'دفعة أولى', closed: false, createdAt: isoStamp(9, 3), demo: true
      },
      {
        id: 'demo-b2', workshopId: 'demo-w2', productId: 'demo-p5',
        modelName: 'تونيك مطرز', color: 'أبيض', size: 'M',
        qtySent: 10, qtyReturned: 0, dateSent: iso(5), dateReturned: null,
        note: '', closed: false, createdAt: isoStamp(5, 4), demo: true
      },
      {
        id: 'demo-b3', workshopId: 'demo-w1', productId: 'demo-p3',
        modelName: 'فستان سواريه', color: 'نبيتي', size: 'S',
        qtySent: 6, qtyReturned: 0, dateSent: iso(3), dateReturned: null,
        note: 'محتاج تسليم قبل الجمعة', closed: false, createdAt: isoStamp(3, 5), demo: true
      },
      {
        id: 'demo-b4', workshopId: 'demo-w1', productId: 'demo-p2',
        modelName: 'قميص قطن', color: 'أزرق', size: 'M',
        qtySent: 10, qtyReturned: 10, dateSent: iso(20), dateReturned: iso(12),
        note: '', closed: true, createdAt: isoStamp(20, 6), demo: true
      }
    ];

    return { products: products, variants: variants, movements: movements, workshops: workshops, batches: batches };
  }

  window.buildDemo = buildDemo;
  window.DEMO_PALETTE = PALETTE;
})();
