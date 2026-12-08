(function () {
  'use strict';
  try {
    const _render = window.render;
    const wrapEl = document.getElementById('wrap');
    let raf = 0, tm = 0;

    function cull() {
      if (S.k < 1.6) return;
      const r = wrapEl.getBoundingClientRect();
      const a = toSvg(r.left, r.top), b = toSvg(r.right, r.bottom);
      const x0 = (a.x - S.tx) / S.k, x1 = (b.x - S.tx) / S.k;
      const y0 = (a.y - S.ty) / S.k, y1 = (b.y - S.ty) / S.k;
      const mx = (x1 - x0) * 0.6, my = (y1 - y0) * 0.6;
      ['pts', 'labels'].forEach(id => {
        const g = document.getElementById(id);
        if (!g) return;
        Array.from(g.children).forEach(el => {
          if (el.classList.contains('ring') || el.classList.contains('sel')) return;
          const x = parseFloat(el.getAttribute('cx') ?? el.getAttribute('x'));
          const y = parseFloat(el.getAttribute('cy') ?? el.getAttribute('y'));
          if (isNaN(x) || isNaN(y)) return;
          if (x < x0 - mx || x > x1 + mx || y < y0 - my || y > y1 + my) el.remove();
        });
      });
    }

    function flush() {
      raf = 0;
      if (tm) { clearTimeout(tm); tm = 0; }
      _render();
      cull();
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

    wrapEl.addEventListener('pointerup', () => { if (S.k > 1) later(); });
    wrapEl.addEventListener('pointercancel', () => { if (S.k > 1) later(); });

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
        '.mapwrap.drag #lines{visibility:hidden}' +
        '.mapwrap.drag svg{shape-rendering:optimizeSpeed}' +
      '}';
    document.head.appendChild(st);
  } catch (e) {
    console.warn('atlas-perf 套用失敗：', e);
  }
})();