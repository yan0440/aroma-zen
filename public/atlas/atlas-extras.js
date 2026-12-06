(function () {
  const IDX = {
    id: 0, mer: 1, num: 2, py: 3, pyp: 4, zs: 5, zt: 6, area: 7,
    who: 8, ok: 9, preg: 10, safety: 11, notes: 12, bi: 13,
    plf: 14, plm: 15, loc: 16, anat: 17, ben: 18, en: 19,
  };

  // 修改既有穴位：寫 id 與要改的欄位
  const PATCH = {
    // ST36: { loc: '新的白話定位', notes: '我的備註' },
  };

  // 新增穴位
  const EXTRAS = [
    // {
    //   id: 'MY-1',
    //   mer: 'EX-HN',
    //   num: 99,
    //   pyp: 'Wode',
    //   zs: '我的穴',
    //   zt: '我的穴',
    //   area: 'Head',
    //   who: 0, ok: 1, preg: 0, bi: 1,
    //   notes: '自訂穴位',
    //   pl: [['face', 200, 150], ['front', 200, 60]],
    //   loc: '白話定位文字',
    //   anat: '解剖定位文字',
    //   en: 'My Point',
    //   ben: { t: [['Headache', 'headache', 'textbook']], a: [], s: [], r: [] },
    // },
  ];

  window.applyAtlasExtras = function (DATA) {
    const byId = new Map(DATA.points.map((a) => [a[0], a]));

    Object.entries(PATCH).forEach(([id, fields]) => {
      const a = byId.get(id);
      if (!a) {
        console.warn('atlas-extras：找不到穴位', id);
        return;
      }

      Object.entries(fields).forEach(([key, value]) => {
        if (key === 'pl') {
          a[IDX.plf] = value;
          a[IDX.plm] = fields.plm || value;
        } else if (key in IDX) {
          if (key === 'ben' && a[IDX.ben] && typeof value === 'object') {
            a[IDX.ben] = Object.assign({}, a[IDX.ben], value);
          } else {
            a[IDX[key]] = value;
          }
        } else {
          console.warn('atlas-extras：未知欄位', key);
        }
      });
    });

    EXTRAS.forEach((p) => {
      if (!p.id || byId.has(p.id)) {
        console.warn('atlas-extras：略過（缺代碼或代碼已存在）', p.id);
        return;
      }

      const plf = p.plf || p.pl || [];
      const arr = [
        p.id, p.mer || '', p.num || 0, p.py || '', p.pyp || '',
        p.zs || '', p.zt || p.zs || '', p.area || '',
        p.who ?? 0, p.ok ?? 1, p.preg ?? 0, p.safety || '', p.notes || '',
        p.bi ?? 1, plf, p.plm || plf, p.loc || '', p.anat || '',
        p.ben || { t: [], a: [], s: [], r: [] }, p.en || '',
      ];

      DATA.points.push(arr);
      byId.set(p.id, arr);
    });
  };
})();