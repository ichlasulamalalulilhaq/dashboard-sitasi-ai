(function () {
  const SA = window.SA;

  // ---------- RQ4 ----------
  dash.draw('penulis', (el) => {
    const g = SA.ambil(el, ['t17', 'penulis_rata']); if (!g) return;
    el.replaceChildren();
    const pts = g[0].map((r) => ({ n: r.nama, ng: r.negara, i: r.institusi, p: Number(r.jumlah_paper), s: Number(r.skor_per_paper), rs: Number(r.rao_stirling), kt: Number(r.peringkat_total), kp: Number(r.peringkat_per_paper), grp: 'total' }))
      .concat(g[1].map((r) => ({ n: r.nama, ng: r.negara, i: r.institusi, p: Number(r.jumlah_paper), s: Number(r.skor_per_paper), rs: Number(r.rao_stirling), kt: Number(r.peringkat_total), kp: Number(r.peringkat_per_paper), grp: 'rata' })));
    const { svg, W, H } = SA.svg(el, 330, 'Jumlah paper penulis terhadap skor per paper: 10 penulis skor total tertinggi dan 10 penulis skor per paper tertinggi');
    const m = { t: 18, r: 18, b: 40, l: 44 };
    const x = d3.scaleLog().domain([2, 200]).range([m.l, W - m.r]);
    const y = d3.scaleLinear().domain([0, 1.5]).range([H - m.b, m.t]);
    svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat(SA.f.n1)).call((s) => s.select('.domain').remove());
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(W < 480 ? 3 : 6, '~s'));
    svg.append('text').attr('x', W - m.r).attr('y', H - 6).attr('text-anchor', 'end').text('Jumlah paper (skala log) →');
    svg.append('text').attr('x', m.l - 38).attr('y', 10).text('Skor per paper ↑');
    svg.append('g').selectAll('circle').data(pts).join('circle').attr('cx', (d) => x(d.p)).attr('cy', (d) => y(d.s)).attr('r', 7)
      .attr('fill', (d) => (d.grp === 'total' ? SA.C.amber : SA.C.mint)).attr('stroke', SA.C.panel).attr('stroke-width', 2);
    const lab = [d3.greatest(pts.filter((d) => d.grp === 'total'), (d) => d.p), d3.greatest(pts.filter((d) => d.grp === 'rata'), (d) => d.s)].filter(Boolean);
    svg.append('g').selectAll('text').data(lab).join('text').attr('x', (d) => (x(d.p) > W * 0.6 ? x(d.p) - 11 : x(d.p) + 11)).attr('y', (d) => y(d.s) + 4)
      .attr('text-anchor', (d) => (x(d.p) > W * 0.6 ? 'end' : 'start')).style('fill', SA.C.fg).style('paint-order', 'stroke').style('stroke', SA.C.panel).style('stroke-width', '3px').text((d) => d.n);
    SA.dekat(svg, el, pts, (d) => x(d.p), (d) => y(d.s), (d) => ({ t: d.n, l: [['Negara', d.ng], ['Jumlah paper (kredit)', SA.f.n1(d.p)], ['Skor per paper', SA.f.n3(d.s)], ['Peringkat skor total', SA.f.n0(d.kt)], ['Peringkat per paper', SA.f.n0(d.kp)]] }));
  });
  dash.draw('peringkatPenulis', (el) => {
    const g = SA.ambil(el, ['t17', 'penulis_rata']); if (!g) return;
    el.replaceChildren();
    const kolom = (judul, rows, kunci, nilai, warna) => {
      const d = SA.mk('div'); d.append(SA.mk('p', 'sa-sub', judul));
      const ol = SA.mk('ol', 'sa-rank'); ol.style.setProperty('--c', warna);
      rows.slice().sort((a, b) => Number(a[kunci]) - Number(b[kunci])).slice(0, 10).forEach((r) => {
        const li = SA.mk('li');
        const nm = SA.mk('span', 'nm', r.nama); nm.append(SA.mk('small', null, r.negara));
        li.append(SA.mk('span', 'i', SA.f.n0(Number(r[kunci]))), nm, SA.mk('span', 'sk', nilai(r)));
        ol.append(li);
      });
      d.append(ol); return d;
    };
    el.append(
      kolom('Skor total tertinggi', g[0], 'peringkat_total', (r) => SA.f.n1(Number(r.skor)), SA.C.amber),
      kolom('Skor per paper tertinggi', g[1], 'peringkat_per_paper', (r) => SA.f.n2(Number(r.skor_per_paper)), SA.C.mint),
    );
  });
  dash.draw('negara', (el) => {
    const g = SA.ambil(el, ['tl10']); if (!g) return;
    el.replaceChildren();
    const rows = g[0].slice().sort((a, b) => Number(b.jumlah_penulis_top100) - Number(a.jumlah_penulis_top100));
    const tip = SA.tip(el);
    const grid = SA.mk('div', 'sa-waffle');
    rows.forEach((r, i) => {
      const n = Number(r.jumlah_penulis_top100);
      for (let k = 0; k < n; k++) {
        const c = SA.mk('i'); c.style.background = i === 0 ? SA.C.amber : i < 3 ? SA.C.sky : 'rgba(241,234,217,.38)';
        SA.pasangTip(c, tip, () => ({ t: 'Negara ' + r.negara, l: [['Penulis di 100 teratas', SA.f.n0(n)]] }));
        grid.append(c);
      }
    });
    const lg = SA.mk('div', 'sa-legend sa-mt');
    rows.slice(0, 6).forEach((r, i) => { const s = SA.mk('span'); const ii = SA.mk('i'); ii.style.background = i === 0 ? SA.C.amber : i < 3 ? SA.C.sky : 'rgba(241,234,217,.38)'; s.append(ii, document.createTextNode(r.negara + ' ' + r.jumlah_penulis_top100)); lg.append(s); });
    const sisa = rows.slice(6).reduce((s, r) => s + Number(r.jumlah_penulis_top100), 0);
    if (sisa) { const s = SA.mk('span'); const ii = SA.mk('i'); ii.style.background = 'rgba(241,234,217,.38)'; s.append(ii, document.createTextNode('negara lain ' + sisa)); lg.append(s); }
    el.append(grid, lg, tip.node);
  });
  dash.draw('slope_penulis', (el) => {
    const g = SA.ambil(el, ['tl11']); if (!g) return;
    el.replaceChildren();
    const pra = g[0].filter((r) => String(r.periode).startsWith('Pra')), pasca = g[0].filter((r) => String(r.periode).startsWith('Pasca'));
    const nPra = new Map(pra.map((r) => [r.id, Number(r.peringkat_dalam_periode)])), nPasca = new Map(pasca.map((r) => [r.id, Number(r.peringkat_dalam_periode)]));
    const N = Math.max(pra.length, pasca.length, 10);
    const { svg, W, H } = SA.svg(el, 330, 'Peringkat 10 penulis teratas sebelum dan sesudah ChatGPT');
    const lw = Math.min(170, W * 0.34), m = { t: 30, b: 12 };
    const x0 = lw, x1 = W - lw;
    const y = d3.scaleLinear().domain([1, N + 1]).range([m.t, H - m.b]);
    svg.append('text').attr('x', x0).attr('y', 14).attr('text-anchor', 'middle').style('fill', SA.C.fg).text('2016–2022');
    svg.append('text').attr('x', x1).attr('y', 14).attr('text-anchor', 'middle').style('fill', SA.C.amber).text('2023–2026');
    const tip = SA.tip(el);
    const garis = (r, a, b, warna, lebar) => svg.append('line').attr('x1', x0).attr('x2', x1).attr('y1', y(a)).attr('y2', y(b)).attr('stroke', warna).attr('stroke-width', lebar).attr('stroke-linecap', 'round');
    pra.forEach((r) => {
      const a = nPra.get(r.id), b = nPasca.get(r.id);
      if (b != null) garis(r, a, b, b < a ? SA.C.mint : SA.C.sky, 2.4);
      else svg.append('line').attr('x1', x0).attr('x2', x0 + (x1 - x0) * 0.3).attr('y1', y(a)).attr('y2', y(a)).attr('stroke', SA.C.coral).attr('stroke-width', 2).attr('stroke-dasharray', '3 3');
    });
    pasca.forEach((r) => {
      if (nPra.has(r.id)) return;
      const b = nPasca.get(r.id);
      svg.append('line').attr('x1', x1 - (x1 - x0) * 0.3).attr('x2', x1).attr('y1', y(b)).attr('y2', y(b)).attr('stroke', SA.C.amber).attr('stroke-width', 2).attr('stroke-dasharray', '3 3');
    });
    const lbl = (list, x, kanan, peta) => list.forEach((r) => {
      const k = peta.get(r.id);
      svg.append('circle').attr('cx', x).attr('cy', y(k)).attr('r', 4.5).attr('fill', kanan ? (nPra.has(r.id) ? SA.C.cream : SA.C.amber) : (nPasca.has(r.id) ? SA.C.cream : SA.C.coral));
      svg.append('text').attr('x', kanan ? x + 9 : x - 9).attr('y', y(k) + 4).attr('text-anchor', kanan ? 'start' : 'end').style('fill', SA.C.fg)
        .text(k + '. ' + SA.pendek(r.nama, Math.round(lw / 7)));
    });
    lbl(pra, x0, false, nPra); lbl(pasca, x1, true, nPasca);
    const pts = pra.map((r) => ({ r, x: x0, y: y(nPra.get(r.id)) })).concat(pasca.map((r) => ({ r, x: x1, y: y(nPasca.get(r.id)) })));
    SA.dekat(svg, el, pts, (d) => d.x, (d) => d.y, (d) => ({ t: d.r.nama, l: [['Peringkat sebelum', nPra.has(d.r.id) ? String(nPra.get(d.r.id)) : 'di luar 10 besar'], ['Peringkat sesudah', nPasca.has(d.r.id) ? String(nPasca.get(d.r.id)) : 'di luar 10 besar'], ['Rerata skor periode ini', SA.f.n2(Number(d.r.rerata_skor))]] }), 30);
  });

  // ---------- RQ5 ----------
  dash.draw('tugasA', (el) => {
    const g = SA.ambil(el, ['t19']); if (!g) return;
    const acak = g[0].find((r) => r.model === 'Tebakan acak');
    const rows = g[0].filter((r) => r.model !== 'Tebakan acak' && !String(r.model).startsWith('Selisih'));
    SA.ci(el, rows, {
      label: (r) => String(r.model).replace('Pembanding: ', 'Pembanding · '), val: (r) => r.PR_AUC, lo: (r) => r.PR_AUC_bawah95, hi: (r) => r.PR_AUC_atas95,
      min: 0, max: 0.8, ref: acak ? Number(acak.PR_AUC) : null, best: (r) => r.model === 'LightGBM',
      tip: (r) => ({ t: r.model, l: [['PR-AUC', SA.f.n3(Number(r.PR_AUC))], ['IK 95%', SA.f.n3(Number(r.PR_AUC_bawah95)) + '–' + SA.f.n3(Number(r.PR_AUC_atas95))], ['ROC-AUC', SA.f.n3(Number(r.ROC_AUC))], ['Presisi@100', SA.f.n3(Number(r.Presisi_at_100))]] }),
    });
  });
  dash.draw('presisi', (el) => {
    const g = SA.ambil(el, ['t19']); if (!g) return;
    el.replaceChildren();
    const rows = g[0].filter((r) => r.model !== 'Tebakan acak' && !String(r.model).startsWith('Selisih'));
    rows.forEach((r) => {
      const v = Number(r.Presisi_at_100), benar = Math.round(v * 100);
      const d = SA.mk('div', 'sa-hit' + (r.model === 'LightGBM' ? ' best' : ''));
      const grid = SA.mk('div', 'g');
      for (let i = 0; i < 100; i++) grid.append(SA.mk('i', i < benar ? 'y' : 'n'));
      const h = SA.mk('div', 'h'); h.append(SA.mk('b', null, SA.f.n1(v * 100) + '%'), SA.mk('span', null, String(r.model).replace('Pembanding: ', '')));
      d.append(h, grid);
      el.append(d);
    });
  });
  function tugasC(el, kolom, lo, hi, maks) {
    const g = SA.ambil(el, ['t20']); if (!g) return;
    const acak = g[0].find((r) => r.model === 'Tebakan acak');
    SA.ci(el, g[0].filter((r) => r.model !== 'Tebakan acak'), {
      label: (r) => r.model, val: (r) => r[kolom], lo: (r) => r[lo], hi: (r) => r[hi], min: 0, max: maks,
      ref: acak ? Number(acak[kolom]) : null, best: (r) => String(r.model).includes('terpilih'),
      tip: (r) => ({ t: r.model, l: [['AP', SA.f.n3(Number(r.AP)) + ' (' + SA.f.n3(Number(r.AP_bawah95)) + '–' + SA.f.n3(Number(r.AP_atas95)) + ')'], ['Presisi@10 per subbidang', SA.f.n3(Number(r.Presisi_at_10_per_subbidang))], ['Presisi@1000', SA.f.n3(Number(r.Presisi_at_1000))]] }),
    });
  }
  dash.draw('tugasC', (el) => tugasC(el, 'AP', 'AP_bawah95', 'AP_atas95', 0.18));
  dash.draw('tugasC10', (el) => tugasC(el, 'Presisi_at_10_per_subbidang', 'P10_bawah95', 'P10_atas95', 0.6));
  dash.draw('tugasD', (el) => {
    const g = SA.ambil(el, ['t21']); if (!g) return;
    el.replaceChildren();
    const rows = g[0].map((r) => ({ m: r.model, a: Number(r['WAPE (%) h=1']), b: Number(r['WAPE (%) h=2']), r }));
    const { svg, W, H } = SA.svg(el, 46 + rows.length * 44, 'Galat prakiraan sitasi (WAPE) untuk 1 dan 2 tahun ke depan per model');
    const lw = Math.min(170, W * 0.34), m = { t: 26, r: 46, b: 8 };
    const x = d3.scaleLinear().domain([0, 60]).range([lw, W - m.r]);
    const y = d3.scaleBand().domain(rows.map((d) => d.m)).range([m.t, H - m.b]).padding(0.3);
    svg.append('g').attr('class', 'grid').attr('transform', `translate(0,${m.t - 6})`).call(d3.axisTop(x).ticks(W < 480 ? 3 : 6).tickSize(-(H - m.t - m.b)).tickFormat((v) => v + '%')).call((s) => s.select('.domain').remove());
    const g2 = svg.append('g').selectAll('g').data(rows).join('g').attr('transform', (d) => `translate(0,${y(d.m) + y.bandwidth() / 2})`);
    g2.append('line').attr('x1', (d) => x(d.a)).attr('x2', (d) => x(d.b)).attr('stroke', 'rgba(241,234,217,.35)').attr('stroke-width', 3).attr('stroke-linecap', 'round');
    g2.append('circle').attr('cx', (d) => x(d.a)).attr('r', 7).attr('fill', SA.C.sky).attr('stroke', SA.C.panel).attr('stroke-width', 2);
    g2.append('circle').attr('cx', (d) => x(d.b)).attr('r', 7).attr('fill', SA.C.amber).attr('stroke', SA.C.panel).attr('stroke-width', 2);
    g2.append('text').attr('x', lw - 12).attr('y', 4).attr('text-anchor', 'end').style('fill', (d) => (d.m === 'LightGBM' ? SA.C.amber : SA.C.fg)).style('font-weight', (d) => (d.m === 'LightGBM' ? 600 : 400)).text((d) => d.m);
    g2.append('text').attr('x', (d) => x(d.b) + 12).attr('y', 4).style('fill', SA.C.fg).text((d) => SA.f.n0(d.b) + '%');
    SA.dekat(svg, el, rows.flatMap((d) => [{ d, h: 1, v: d.a }, { d, h: 2, v: d.b }]), (p) => x(p.v), (p) => y(p.d.m) + y.bandwidth() / 2, (p) => ({ t: p.d.m + ' · ' + p.h + ' tahun ke depan', l: [['WAPE', SA.fmt('pct2', p.v)], ['MAE log', SA.f.n3(Number(p.d.r['MAE log h=' + p.h]))]] }), 18);
  });
  dash.draw('topik', (el) => {
    const g = SA.ambil(el, ['tl14']); if (!g) return;
    const rows = g[0].slice().sort((a, b) => Number(b.tumbuh_2025_2027_persen) - Number(a.tumbuh_2025_2027_persen));
    SA.bars(el, rows, {
      label: (r) => r.topik, val: (r) => Number(r.tumbuh_2025_2027_persen), lw: '48%', fmt: (v) => (v >= 0 ? '+' : '−') + SA.f.n0(Math.abs(v)) + '%',
      diverging: rows.some((r) => Number(r.tumbuh_2025_2027_persen) < 0),
      color: (r) => (Number(r.tumbuh_2025_2027_persen) >= 0 ? SA.C.mint : SA.C.coral),
      tip: (r) => ({ t: r.topik, l: [['Sitasi non-teknis 2025', SA.f.n0(Number(r.nyata_2025))], ['2026 sementara', SA.f.n0(Number(r.sementara_2026))], ['Proyeksi 2026 / 2027', SA.f.n0(Number(r.proyeksi_2026)) + ' / ' + SA.f.n0(Number(r.proyeksi_2027))], ['Jangkauan non-teknis', SA.f.n3(Number(r.jangkauan_nonteknis))]] }),
    });
  });
  dash.draw('calon', (el) => {
    const g = SA.ambil(el, ['calon_bintang']); if (!g) return;
    el.replaceChildren();
    g[0].slice(0, 6).forEach((r, i) => {
      const d = SA.mk('div', 'sa-card-mini');
      const h = SA.mk('div', 'h'); h.append(SA.mk('span', 'no', String(i + 1).padStart(2, '0')), SA.mk('span', 'k', 'terbit ' + r.kohort));
      const st = SA.mk('div', 'st');
      [['sitasi tahun ke-1', SA.f.n0(Number(r.sitasi_awal))], ['subbidang', SA.f.n0(Number(r.n_subbidang_awal))], ['keragaman', SA.f.n2(Number(r.rs_awal))]].forEach(([k, v]) => { const s = SA.mk('span'); s.append(SA.mk('b', null, v), document.createTextNode(k)); st.append(s); });
      d.append(h, SA.mk('p', 'j', SA.pendek(r.judul, 90)), SA.mk('p', 'jr', r.jurnal), st);
      el.append(d);
    });
  });

  // ---------- Ketahanan ----------
  dash.draw('uji', (el) => {
    const g = SA.ambil(el, ['t22']); if (!g) return;
    el.replaceChildren();
    const grup = d3.groups(g[0], (r) => r.uji);
    grup.forEach(([uji, rows]) => {
      const c = SA.mk('div', 'sa-uji');
      const ok = rows.filter((r) => String(r.bacaan).startsWith('stabil')).length, sens = rows.some((r) => r.bacaan === 'sensitif');
      const h = SA.mk('div', 'h'); h.append(SA.mk('b', null, uji), SA.pill(sens ? 'sensitif' : 'stabil', sens ? 'warn' : 'ok'));
      c.append(h);
      rows.forEach((r) => {
        const v = String(r.nilai), m = v.match(/^(\d+)\/(\d+)$/);
        const row = SA.mk('div', 'r');
        row.append(SA.mk('span', 'u', r.ukuran));
        if (m) {
          const tr = SA.mk('span', 'tr'); const fl = SA.mk('span', 'fl'); fl.style.width = (Number(m[1]) / Number(m[2])) * 100 + '%'; tr.append(fl);
          row.append(tr, SA.mk('span', 'n', m[1] + '/' + m[2]));
        } else if (/^[\d.]+$/.test(v) && Number(v) <= 1 && /τ|NMI/.test(r.ukuran)) {
          const tr = SA.mk('span', 'tr'); const fl = SA.mk('span', 'fl' + (r.bacaan === 'sensitif' ? ' lo' : '')); fl.style.width = Number(v) * 100 + '%'; tr.append(fl);
          row.append(tr, SA.mk('span', 'n', SA.f.n2(Number(v))));
        } else {
          row.classList.add('teks');
          row.append(SA.mk('span', 'n', /^-?[\d.]+$/.test(v) ? SA.f.n2(Number(v)) : v.replace(/(\d)\.(\d)/g, '$1,$2')));
        }
        c.append(row);
      });
      c.dataset.ok = ok;
      el.append(c);
    });
  });
  dash.draw('kestabilan', (el) => {
    const g = SA.ambil(el, ['kestabilan']); if (!g) return;
    el.replaceChildren();
    const SERI = [['bidang', 'Bidang', SA.C.amber], ['penulis', 'Penulis', SA.C.mint], ['paper', 'Paper', SA.C.sky]];
    const data = SERI.map(([k, nama, c]) => ({ k, nama, c, rows: g[0].filter((r) => r.jenis === k).map((r) => ({ t: Number(r.tahun_b), v: Number(r.tau_b), n: Number(r.n_bersama), p: Number(r.p) })).sort((a, b) => a.t - b.t) })).filter((s) => s.rows.length);
    if (!data.length) { el.append(SA.mk('p', 'sa-sub', 'Tidak ada data.')); return; }
    const { svg, W, H } = SA.svg(el, 260, 'Kendall tau-b peringkat bidang, penulis, dan paper antara dua tahun berurutan, 2016–2026');
    const m = { t: 14, r: 64, b: 28, l: 36 };
    const x = d3.scaleLinear().domain([2017, 2026]).range([m.l, W - m.r]);
    const y = d3.scaleLinear().domain([0, 1]).range([H - m.b, m.t]);
    svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat((v) => SA.f.n1(v))).call((s) => s.select('.domain').remove()).call((s) => s.selectAll('text').attr('x', -6));
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(W < 420 ? 4 : 9).tickFormat(d3.format('d')).tickSizeOuter(0));
    const line = d3.line().x((d) => x(d.t)).y((d) => y(d.v));
    data.forEach((s) => {
      svg.append('path').attr('d', line(s.rows)).attr('fill', 'none').attr('stroke', s.c).attr('stroke-width', 2);
      svg.append('g').selectAll('circle').data(s.rows).join('circle').attr('cx', (d) => x(d.t)).attr('cy', (d) => y(d.v)).attr('r', 3.5).attr('fill', s.c).attr('stroke', SA.C.panel).attr('stroke-width', 1.5);
      const akhir = s.rows[s.rows.length - 1];
      svg.append('text').attr('x', x(akhir.t) + 8).attr('y', y(akhir.v) + 4).style('fill', SA.C.fg).text(s.nama);
    });
    const tip = SA.tip(el);
    const cross = svg.append('line').attr('y1', m.t).attr('y2', H - m.b).attr('stroke', 'rgba(241,234,217,.35)').style('opacity', 0);
    svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b).attr('fill', 'transparent')
      .on('pointermove', (e) => {
        const t = Math.round(x.invert(d3.pointer(e)[0]));
        const baris = data.map((s) => [s.nama, s.rows.find((r) => r.t === t)]).filter((b) => b[1]);
        if (!baris.length) return;
        cross.attr('x1', x(t)).attr('x2', x(t)).style('opacity', 1);
        tip.show(e, (t - 1) + ' → ' + t + (t === 2026 ? ' (2026 belum lengkap)' : ''), baris.map(([nm, r]) => [nm, 'τ-b ' + SA.f.n3(r.v) + (r.p > 0.05 ? ' (tidak signifikan)' : '')]));
      })
      .on('pointerleave', () => { cross.style('opacity', 0); tip.hide(); });
    el.append(tip.node);
  });
  dash.draw('selfcit', (el) => {
    const g = SA.ambil(el, ['tl15']); if (!g) return;
    const rows = g[0].slice().sort((a, b) => Number(b.persen_self) - Number(a.persen_self)).slice(0, 8);
    SA.bars(el, rows, {
      label: (r) => r.jurnal, val: (r) => Number(r.persen_self), lw: '50%', fmt: (v) => SA.fmt('pct1', v),
      color: () => SA.C.coral,
      tip: (r) => ({ t: r.jurnal, l: [['Relasi valid', SA.f.n0(Number(r.relasi_valid))], ['Self-citation', SA.f.n0(Number(r.self_citation))], ['Persentase', SA.fmt('pct2', r.persen_self)]] }),
    });
  });

  // ---------- Navigasi dan tombol periode ----------
  const tombol = document.querySelectorAll('.sa-nav button[data-ke]');
  document.querySelectorAll('button[data-ke]').forEach((b) => b.addEventListener('click', () => {
    const t = document.getElementById(b.dataset.ke);
    if (t) { t.scrollIntoView({ behavior: SA.motion ? 'smooth' : 'auto', block: 'start' }); dash.setLink(b.dataset.ke); }
  }));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) tombol.forEach((b) => b.classList.toggle('on', b.dataset.ke === e.target.id));
    }), { root: document, rootMargin: '-35% 0px -60% 0px' });
    document.querySelectorAll('.sa-sec[id]').forEach((s) => io.observe(s));
  }
  const awal = decodeURIComponent(location.hash.slice(1));
  if (awal) { const t = document.getElementById(awal); if (t) setTimeout(() => t.scrollIntoView(), 400); }
  const seg = document.querySelectorAll('.sa-seg button[data-p]');
  seg.forEach((b) => b.addEventListener('click', () => {
    window.SA_periode = b.dataset.p;
    seg.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    dash.draw('jaringan'); dash.draw('komunitas');
  }));
})();
