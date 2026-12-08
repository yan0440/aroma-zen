(function () {
  'use strict';
  try {
    const _render = window.render;
    const _applyT = window.applyT;
    const wrapEl = document.getElementById('wrap');
    const svgEl = document.getElementById('map');
    let raf = 0, tm = 0, at = 0, zooming = false;
    let cTx = S.tx, cTy = S.ty, cK = S.k, bm = null;

    function measure() {
      const m = svgEl.getScreenCTM();
      const r = svgEl.getBoundingClientRect();
      bm = { a: m.a, e: m.e, f: m.f, ox: m.e - r.left, oy: m.f - r.top };
    }

    function visual() {
      if (!svgEl.style.transform) measure();
      const s = S.k / cK;
      const ttx = S.tx - s * cTx, tty = S.ty - s * cTy;
      const X = bm.a * ttx + bm.ox * (1 - s);
      const Y = bm.a * tty + bm.oy * (1 - s);
      svgEl.style.transformOrigin = '0 0';
      svgEl.style.transform = 'translate3d(' + X + 'px,' + Y + 'px,0) scale(' + s + ')';
    }

    function commit() {
      if (tm) { clearTimeout(tm); tm = 0; }
      zooming = false;
      if (svgEl.style.transform) svgEl.style.transform = '';
      cTx = S.tx; cTy = S.ty; cK = S.k;
      _applyT();
    }

    function cull() {
      if (S.k < 1.6) return;
      const r = wrapEl.getBoundingClientRect();
      const a = toSvg(Math.max(0, r.left), Math.max(0, r.top));
      const b = toSvg(Math.min(window.innerWidth, r.right), Math.min(window.innerHeight, r.bottom));
      const x0 = (a.x - S.tx) / S.k, x1 = (b.x - S.tx) / S.k;
      const y0 = (a.y - S.ty) / S.k, y1 = (b.y - S.ty) / S.k;
      const mx = (x1 - x0) * 0.2, my = (y1 - y0) * 0.2;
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
      commit();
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

    window.applyT = function () {
      if (zooming || (wrapEl.classList.contains('drag') && S.k > 1)) { visual(); return; }
      if (at) return;
      at = requestAnimationFrame(() => {
        at = 0;
        if (svgEl.style.transform) svgEl.style.transform = '';
        cTx = S.tx; cTy = S.ty; cK = S.k;
        _applyT();
      });
    };

    window.zoomAt = function (f, cx, cy) {
      const nk = Math.min(8, Math.max(1, S.k * f));
      const fn = nk / S.k;
      if (fn === 1) return;
      if (!svgEl.style.transform) measure();
      const p = { x: (cx - bm.e) / bm.a, y: (cy - bm.f) / bm.a };
      S.tx = p.x - (p.x - S.tx) * fn;
      S.ty = p.y - (p.y - S.ty) * fn;
      S.k = nk;
      if (S.k === 1) { S.tx = 0; S.ty = 0; }
      zooming = true;
      visual();
      later();
    };

    wrapEl.addEventListener('pointerdown', () => {
      if (svgEl.style.transform) { commit(); later(); }
    }, true);
    const end = () => {
      if (svgEl.style.transform) { commit(); later(); }
      else if (S.k > 1) later();
    };
    wrapEl.addEventListener('pointerup', end);
    wrapEl.addEventListener('pointercancel', end);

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
      '#map{will-change:transform}' +
      '@media (pointer:coarse){.pt{stroke:none}.mline{opacity:.35}.plabel{stroke-width:2px}}';
    document.head.appendChild(st);
  } catch (e) {
    console.warn('atlas-perf 套用失敗：', e);
  }
})();