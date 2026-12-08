(function () {
  'use strict';
  try {
    const _render = window.render;
    let raf = 0, tm = 0;

    function flush() {
      raf = 0;
      if (tm) { clearTimeout(tm); tm = 0; }
      _render();
    }
    window.render = function () {
      if (tm) { clearTimeout(tm); tm = 0; }
      if (!raf) raf = requestAnimationFrame(flush);
    };
    function later() {
      if (tm) clearTimeout(tm);
      tm = setTimeout(flush, 140);
    }

    const _applyT = window.applyT;
    let at = 0;
    window.applyT = function () {
      if (at) return;
      at = requestAnimationFrame(() => { at = 0; _applyT(); });
    };

    window.zoomAt = function (f, cx, cy) {
      const nk = Math.min(8, Math.max(1, S.k * f));
      const fn = nk / S.k;
      if (fn === 1) return;
      const p = toSvg(cx, cy);
      S.tx = p.x - (p.x - S.tx) * fn;
      S.ty = p.y - (p.y - S.ty) * fn;
      S.k = nk;
      if (S.k === 1) { S.tx = 0; S.ty = 0; }
      window.applyT();
      later();
    };

    function memo(name, keyFn) {
      const f = window[name];
      let last = null;
      window[name] = function (...a) {
        const k = keyFn();
        if (k === last) return;
        last = k;
        return f.apply(this, a);
      };
    }
    memo('renderList', () =>
      [S.view, S.sex, S.q, S.area, [...S.mers].join(','), S.hideNeedle, S.sel].join('|'));
    memo('renderTabs', () => S.view + '|' + S.sex);

    const st = document.createElement('style');
    st.textContent =
      '@media (pointer:coarse){' +
        '.pt{stroke:none}.mline{opacity:.35}' +
        '.mapwrap.drag #lines,.mapwrap.drag #labels{visibility:hidden}' +
        '.mapwrap.drag svg{shape-rendering:optimizeSpeed}' +
      '}';
    document.head.appendChild(st);
  } catch (e) {
    console.warn('atlas-perf 套用失敗：', e);
  }
})();