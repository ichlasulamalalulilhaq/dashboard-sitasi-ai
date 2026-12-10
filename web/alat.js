(function () {
  const loc = d3.formatLocale({ decimal: ',', thousands: '.', grouping: [3], currency: ['', ''] });
  const SA = (window.SA = window.SA || {});
  SA.f = {
    n0: loc.format(',.0f'), n1: loc.format(',.1f'), n2: loc.format(',.2f'), n3: loc.format(',.3f'), n4: loc.format(',.4f'),
    s: loc.format('.2~s'),
  };
  SA.fmt = function (k, v) {
    if (k === 'txt') return String(v);
    const x = +v;
    if (!isFinite(x)) return String(v);
    if (k === 'pct0') return SA.f.n0(x) + '%';
    if (k === 'pct1') return SA.f.n1(x) + '%';
    if (k === 'pct2') return SA.f.n2(x) + '%';
    if (k === 'pp') return (x > 0 ? '+' : x < 0 ? '−' : '') + SA.f.n2(Math.abs(x));
    return (SA.f[k] || SA.f.n0)(x);
  };
  SA.ringkas = function (x) {
    x = +x;
    if (Math.abs(x) >= 1e6) return SA.f.n1(x / 1e6) + ' jt';
    if (Math.abs(x) >= 1e3) return SA.f.n1(x / 1e3) + ' rb';
    return SA.f.n0(x);
  };
  SA.pendek = function (s, n) {
    s = String(s || '');
    const c = s.split(/[:—–]/)[0].trim();
    const t = c.length >= 12 ? c : s;
    return t.length > (n || 42) ? t.slice(0, (n || 42) - 1).trim() + '…' : t;
  };
  SA.C = { amber: '#F2B134', sky: '#79B4F0', coral: '#E8684A', mint: '#6CCFB4', cream: '#E7E1D3', lime: '#A6D96A', lilac: '#B79CE8', muted: '#A9C1BE', panel: '#154753', bg: '#0F3540', fg: '#F1EAD9' };
  SA.K = { K1: '#79B4F0', K2: '#E8684A', K3: '#A6D96A' };
  SA.motion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
  SA.seen = new WeakSet();
  SA.enc = (s) => String(s).replace(/[%&=,]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());
  SA.mk = function (tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  // Ambil data; tangani status. kosong=true untuk tbody/list (tanpa tanda —).
  SA.ambil = function (el, ids, kosong) {
    const ds = ids.map((id) => dash.data(id));
    if (!ds.some((d) => d.status === 'loading')) el.classList.remove('dash-skeleton');
    if (ds.some((d) => d.status === 'error' || d.status === 'missing')) {
      el.replaceChildren();
      if (el.tagName === 'TBODY') {
        const tr = SA.mk('tr'); const td = SA.mk('td', 'sa-err', 'Data tabel ini gagal dimuat.'); td.colSpan = 9; tr.append(td); el.append(tr);
      } else el.append(SA.mk('p', 'sa-err', 'Data bagian ini gagal dimuat.'));
      return null;
    }
    if (ds.some((d) => d.status !== 'ok')) {
      el.replaceChildren();
      if (!kosong) el.textContent = '—';
      return null;
    }
    return ds.map((d) => d.data);
  };
  SA.tip = function (host) {
    const n = SA.mk('div', 'sa-tip');
    n.setAttribute('role', 'tooltip');
    function pos(e) {
      const b = host.getBoundingClientRect();
      const w = n.offsetWidth, h = n.offsetHeight;
      let x = e.clientX - b.left + 14, y = e.clientY - b.top + 14;
      if (x + w > b.width) x = Math.max(0, e.clientX - b.left - w - 14);
      if (y + h > b.height + 40) y = Math.max(0, e.clientY - b.top - h - 10);
      n.style.left = x + 'px'; n.style.top = y + 'px';
    }
    return {
      node: n,
      show(e, t, l) {
        n.replaceChildren(SA.mk('b', null, t));
        (l || []).forEach(([k, v]) => { const d = SA.mk('div'); d.append(SA.mk('span', null, k + ': '), document.createTextNode(v)); n.append(d); });
        n.style.opacity = 1; pos(e);
      },
      move: pos,
      hide() { n.style.opacity = 0; },
    };
  };
  function pasangTip(node, tip, isi) {
    node.addEventListener('pointerenter', (e) => { const t = isi(); tip.show(e, t.t, t.l); });
    node.addEventListener('pointermove', (e) => tip.move(e));
    node.addEventListener('pointerleave', () => tip.hide());
  }
  SA.pasangTip = pasangTip;
  // SVG dasar dengan viewBox selebar kotaknya
  SA.svg = function (el, H, label) {
    const W = Math.max(280, el.clientWidth || 640);
    const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('height', H).attr('role', 'img').attr('aria-label', label);
    return { svg, W, H };
  };
  // Titik terdekat untuk tooltip di scatter
  SA.dekat = function (svg, el, pts, X, Y, isi, rMax) {
    const tip = SA.tip(el);
    const fokus = svg.append('circle').attr('fill', 'none').attr('stroke', SA.C.fg).attr('stroke-width', 2).style('opacity', 0).style('pointer-events', 'none');
    svg.on('pointermove', (e) => {
      const [px, py] = d3.pointer(e);
      const p = d3.least(pts, (d) => (X(d) - px) ** 2 + (Y(d) - py) ** 2);
      if (!p || (X(p) - px) ** 2 + (Y(p) - py) ** 2 > (rMax || 26) ** 2) { fokus.style('opacity', 0); tip.hide(); return; }
      fokus.attr('cx', X(p)).attr('cy', Y(p)).attr('r', 9).style('opacity', 1);
      const t = isi(p); tip.show(e, t.t, t.l);
    }).on('pointerleave', () => { fokus.style('opacity', 0); tip.hide(); });
    el.append(tip.node);
  };
  // Bar horizontal berbasis HTML
  SA.bars = function (el, rows, c) {
    el.replaceChildren();
    if (c.lw) el.style.setProperty('--lw', c.lw);
    const tip = SA.tip(el);
    const vals = rows.map(c.val);
    const div = !!c.diverging;
    const lo = div ? Math.min(0, d3.min(vals)) : 0;
    const hi = c.max != null ? c.max : Math.max(d3.max(vals), c.tick ? d3.max(rows, c.tick) : 0, div ? 0 : 1e-9);
    const x = (v) => ((v - lo) / (hi - lo || 1)) * 100;
    const anim = SA.motion && !SA.seen.has(el);
    SA.seen.add(el);
    rows.forEach((r, i) => {
      const row = SA.mk('div', 'sa-bar' + (div ? ' div' : ''));
      const lb = SA.mk('span', 'lb', c.label(r));
      if (c.sub) { const s = c.sub(r); if (s) lb.append(SA.mk('small', null, s)); }
      const tr = SA.mk('span', 'tr');
      const fl = SA.mk('span', 'fl');
      const v = vals[i];
      if (div) {
        const a = SA.mk('span', 'ax'); a.style.left = x(0) + '%'; tr.append(a);
        fl.style.left = Math.min(x(0), x(v)) + '%'; fl.style.width = Math.abs(x(v) - x(0)) + '%';
        if (v < 0) fl.style.transformOrigin = 'right';
      } else fl.style.width = x(v) + '%';
      fl.style.background = c.color(r);
      if (anim) { fl.classList.add('sa-grow'); fl.style.animationDelay = i * 22 + 'ms'; }
      tr.append(fl);
      if (c.tick) { const t = SA.mk('span', 'tk'); t.style.left = 'calc(' + x(c.tick(r)) + '% - 1px)'; tr.append(t); }
      row.append(lb, tr, SA.mk('span', 'vl', c.fmt(v, r)));
      if (c.tip) pasangTip(row, tip, () => c.tip(r));
      el.append(row);
    });
    el.append(tip.node);
  };
  // Titik + interval kepercayaan
  SA.ci = function (el, rows, c) {
    el.replaceChildren();
    const tip = SA.tip(el);
    const lo = c.min || 0, hi = c.max;
    const x = (v) => Math.max(0, Math.min(100, ((v - lo) / (hi - lo)) * 100));
    rows.forEach((r) => {
      const best = c.best && c.best(r);
      const row = SA.mk('div', 'row' + (best ? ' best' : ''));
      const tr = SA.mk('span', 'tr');
      if (c.ref != null) { const rf = SA.mk('span', 'ref'); rf.style.left = x(c.ref) + '%'; tr.append(rf); }
      const a = +c.lo(r), b = +c.hi(r);
      const col = best ? SA.C.amber : c.color ? c.color(r) : SA.C.sky;
      if (isFinite(a) && isFinite(b) && c.lo(r) !== '' && c.hi(r) !== '') {
        const wh = SA.mk('span', 'wh'); wh.style.left = x(a) + '%'; wh.style.width = x(b) - x(a) + '%'; wh.style.background = col; tr.append(wh);
      }
      const dt = SA.mk('span', 'dt'); dt.style.left = x(+c.val(r)) + '%'; dt.style.background = col; tr.append(dt);
      row.append(SA.mk('span', 'lb', c.label(r)), tr, SA.mk('span', 'vl', SA.fmt(c.fmt || 'n3', c.val(r))));
      if (c.tip) pasangTip(row, tip, () => c.tip(r));
      el.append(row);
    });
    el.append(tip.node);
  };
  SA.pill = function (text, cls) { return SA.mk('span', 'sa-pill' + (cls ? ' ' + cls : ''), text); };
  SA.td = function (text, cls) { return SA.mk('td', cls, text); };
})();
