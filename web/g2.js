(function () {
  const SA = window.SA;
  window.SA_periode = window.SA_periode || 'semua';

  dash.calc('jurnal_puncak', {
    title: 'Jurnal dengan sitasi per artikel tertinggi dan artikel terbanyak',
    description: 'Baris jurnal dengan nilai sitasi_per_artikel terbesar dan baris dengan jumlah artikel terbesar.',
    inputs: ['jurnal_ai'],
    fn: (rows) => {
      const a = d3.greatest(rows, (r) => Number(r.sitasi_per_artikel)), b = d3.greatest(rows, (r) => Number(r.artikel));
      return [{ ukuran: 'per_artikel', jurnal: a ? a.jurnal : null, nilai: a ? Number(a.sitasi_per_artikel) : null }, { ukuran: 'artikel', jurnal: b ? b.jurnal : null, nilai: b ? Number(b.artikel) : null }];
    },
  });
  dash.calc('pita_ringkas', {
    title: 'Bidang yang porsi 2025-nya keluar dari pita tren lama',
    description: 'Jumlah bidang dengan kesimpulan selain "sesuai tren lama", dan jumlah bidang yang diuji.',
    inputs: ['t10'],
    fn: (rows) => [{ ukuran: 'keluar', n: rows.filter((r) => r.kesimpulan !== 'sesuai tren lama').length }, { ukuran: 'total', n: rows.length }],
  });
  dash.calc('er_kali', {
    title: 'Kelipatan engagement rate Decision Sciences dibanding Medicine, 2025',
    description: 'er_2025 Decision Sciences dibagi er_2025 Medicine.',
    inputs: ['t11'],
    fn: (rows) => {
      const a = rows.find((r) => r.bidang === 'Decision Sciences'), b = rows.find((r) => r.bidang === 'Medicine');
      return a && b ? Number(a.er_2025) / Number(b.er_2025) : null;
    },
  });
  dash.calc('ap_kali', {
    title: 'Kelipatan AP regresi logistik dibanding pembanding popularitas',
    description: 'AP model terpilih dibagi AP pembanding popularitas pada uji Tugas C.',
    inputs: ['t20'],
    fn: (rows) => {
      const a = rows.find((r) => String(r.model).includes('terpilih')), b = rows.find((r) => r.model === 'Pembanding popularitas');
      return a && b ? Number(a.AP) / Number(b.AP) : null;
    },
  });

  // ---------- RQ2 ----------
  dash.draw('area', (el) => {
    const g = SA.ambil(el, ['tren_bidang']); if (!g) return;
    el.replaceChildren();
    const UTAMA = ['Computer Science', 'Engineering', 'Decision Sciences', 'Medicine', 'Social Sciences', 'Psychology'];
    const WARNA = [SA.C.sky, SA.C.lime, SA.C.amber, SA.C.coral, SA.C.mint, SA.C.lilac, 'rgba(241,234,217,.28)'];
    const kunci = UTAMA.concat(['Bidang lain']);
    const tahun = Array.from(new Set(g[0].map((r) => Number(r.tahun)))).sort((a, b) => a - b);
    const data = tahun.map((t) => {
      const o = { t };
      kunci.forEach((k) => (o[k] = 0));
      g[0].filter((r) => Number(r.tahun) === t).forEach((r) => { const k = UTAMA.includes(r.bidang) ? r.bidang : 'Bidang lain'; o[k] += Number(r.proporsi); });
      return o;
    });
    const { svg, W, H } = SA.svg(el, 320, 'Porsi sitasi per bidang setiap tahun, 2016–2026, bertumpuk sampai 100 persen');
    const m = { t: 10, r: W < 520 ? 10 : 132, b: 26, l: 36 };
    const x = d3.scaleLinear().domain(d3.extent(tahun)).range([m.l, W - m.r]);
    const y = d3.scaleLinear().domain([0, 100]).range([H - m.b, m.t]);
    const st = d3.stack().keys(kunci)(data);
    svg.append('g').selectAll('path').data(st).join('path').attr('fill', (d, i) => WARNA[i]).attr('stroke', SA.C.panel).attr('stroke-width', 1)
      .attr('d', d3.area().x((d) => x(d.data.t)).y0((d) => y(d[0])).y1((d) => y(d[1])));
    svg.append('line').attr('x1', x(2022.5)).attr('x2', x(2022.5)).attr('y1', m.t).attr('y2', H - m.b).attr('stroke', SA.C.fg).attr('stroke-dasharray', '3 3');
    svg.append('text').attr('x', x(2022.5) + 4).attr('y', m.t + 12).style('fill', SA.C.fg).text('ChatGPT');
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(W < 480 ? 5 : 11).tickFormat(d3.format('d')).tickSizeOuter(0));
    svg.append('g').attr('class', 'axis').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickFormat((v) => v + '%'));
    if (m.r > 100) {
      const akhir = data[data.length - 2] || data[data.length - 1];
      const ys = st.map((s, i) => ({ k: kunci[i], y: y((s[s.length - 2][0] + s[s.length - 2][1]) / 2), i })).sort((a, b) => a.y - b.y);
      for (let i = 1; i < ys.length; i++) if (ys[i].y - ys[i - 1].y < 13) ys[i].y = ys[i - 1].y + 13;
      svg.append('g').selectAll('text').data(ys).join('text').attr('x', W - m.r + 8).attr('y', (d) => d.y + 4).style('fill', SA.C.fg)
        .text((d) => d.k + ' ' + SA.f.n0(akhir[d.k]) + '%');
    }
    const tip = SA.tip(el);
    const cross = svg.append('line').attr('y1', m.t).attr('y2', H - m.b).attr('stroke', SA.C.fg).style('opacity', 0);
    svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b).attr('fill', 'transparent')
      .on('pointermove', (e) => {
        const t = Math.round(x.invert(d3.pointer(e)[0])); const d = data.find((r) => r.t === t); if (!d) return;
        cross.attr('x1', x(t)).attr('x2', x(t)).style('opacity', 0.6);
        tip.show(e, 'Tahun ' + t + (t === 2026 ? ' (belum lengkap)' : ''), kunci.map((k) => [k, SA.fmt('pct1', d[k])]));
      }).on('pointerleave', () => { cross.style('opacity', 0); tip.hide(); });
    if (m.r <= 100) {
      const lg = SA.mk('div', 'sa-legend sa-mt');
      kunci.forEach((k, i) => { const s = SA.mk('span'); const ii = SA.mk('i'); ii.style.background = WARNA[i]; s.append(ii, document.createTextNode(k)); lg.append(s); });
      el.append(lg);
    }
    el.append(tip.node);
  });
  dash.draw('bidang26', (el) => {
    const g = SA.ambil(el, ['t09']); if (!g) return;
    const rows = g[0].slice().sort((a, b) => Number(a.peringkat) - Number(b.peringkat));
    SA.bars(el, rows, {
      label: (r) => r.bidang, val: (r) => Number(r.persen), lw: '46%',
      fmt: (v) => SA.fmt('pct1', v),
      color: (r) => (r.kelompok === 'teknis' ? SA.C.sky : SA.C.amber),
      tip: (r) => ({ t: r.bidang, l: [['Sitasi', SA.f.n0(Number(r.sitasi))], ['Porsi', SA.fmt('pct2', r.persen)], ['Peringkat', r.peringkat], ['Kelompok', r.kelompok]] }),
    });
  });
  dash.draw('prapasca', (el) => {
    const g = SA.ambil(el, ['t10']); if (!g) return;
    const rows = g[0].slice().sort((a, b) => Number(b.selisih_pasca_pra_pp) - Number(a.selisih_pasca_pra_pp));
    SA.bars(el, rows, {
      diverging: true, lw: '44%',
      label: (r) => r.bidang, val: (r) => Number(r.selisih_pasca_pra_pp),
      fmt: (v) => SA.fmt('pp', v),
      color: (r) => (Number(r.selisih_pasca_pra_pp) >= 0 ? SA.C.amber : SA.C.sky),
      tip: (r) => ({ t: r.bidang, l: [['Porsi sebelum', SA.fmt('pct2', r.porsi_pra)], ['Porsi sesudah', SA.fmt('pct2', r.porsi_pasca)], ['Kesimpulan uji tren', r.kesimpulan]] }),
    });
  });
  dash.draw('pita', (el) => {
    const g = SA.ambil(el, ['t10']); if (!g) return;
    el.replaceChildren();
    const rows = g[0].slice().sort((a, b) => Number(b.nyata_2025) - Number(a.nyata_2025));
    const tip = SA.tip(el);
    rows.forEach((r) => {
      const lo = Number(r.pita_bawah_2025), hi = Number(r.pita_atas_2025), v = Number(r.nyata_2025), t = Number(r.tren_lama_2025);
      const a = Math.min(lo, v), b = Math.max(hi, v), pad = (b - a) * 0.25 || 0.5;
      const sx = (z) => ((z - (a - pad)) / (b - a + 2 * pad)) * 100;
      const keluar = r.kesimpulan !== 'sesuai tren lama';
      const row = SA.mk('div', 'sa-pita' + (keluar ? ' out' : ''));
      const tr = SA.mk('span', 'tr');
      const band = SA.mk('span', 'band'); band.style.left = sx(lo) + '%'; band.style.width = sx(hi) - sx(lo) + '%';
      const tk = SA.mk('span', 'tk'); tk.style.left = sx(t) + '%';
      const dt = SA.mk('span', 'dt'); dt.style.left = sx(v) + '%';
      tr.append(band, tk, dt);
      row.append(SA.mk('span', 'lb', r.bidang), tr, SA.mk('span', 'vl', keluar ? r.kesimpulan : 'sesuai tren'));
      SA.pasangTip(row, tip, () => ({ t: r.bidang, l: [['Porsi nyata 2025', SA.fmt('pct2', v)], ['Perkiraan tren lama', SA.fmt('pct2', t)], ['Pita 95%', SA.f.n2(lo) + '–' + SA.fmt('pct2', hi)], ['Hasil', r.kesimpulan]] }));
      el.append(row);
    });
    el.append(tip.node);
  });
  dash.draw('heat', (el) => {
    const g = SA.ambil(el, ['er_tahunan']); if (!g) return;
    el.replaceChildren();
    const rows = g[0].map((r) => ({ t: Number(r.tahun), b: r.bidang, v: Number(r.er_per_1000), n: Number(r.karya_pengutip_ai), N: Number(r.total_karya_openalex) }));
    const tahun = Array.from(new Set(rows.map((r) => r.t))).sort((a, b) => a - b);
    const urut = Array.from(d3.rollup(rows.filter((r) => r.t === 2025), (v) => v[0].v, (r) => r.b)).sort((a, b) => b[1] - a[1]).map((d) => d[0]);
    const W = Math.max(300, el.clientWidth || 640), lw = W < 520 ? 118 : 190, cell = 18, H = urut.length * cell + 30;
    const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('height', H).attr('role', 'img').attr('aria-label', 'Peta panas engagement rate 26 bidang per tahun');
    const x = d3.scaleBand().domain(tahun).range([lw, W - 6]).padding(0.08);
    const y = d3.scaleBand().domain(urut).range([4, H - 26]).padding(0.08);
    const vmin = 0.1;
    const c = d3.scaleSequentialLog([vmin, d3.max(rows, (r) => r.v)], d3.interpolateRgbBasis(['#173f4a', '#2a6f7a', '#6CCFB4', '#F2B134'])).clamp(true);
    svg.append('g').selectAll('rect').data(rows).join('rect').attr('x', (d) => x(d.t)).attr('y', (d) => y(d.b)).attr('width', x.bandwidth()).attr('height', y.bandwidth()).attr('rx', 3)
      .attr('fill', (d) => c(Math.max(vmin, d.v))).attr('opacity', (d) => (d.t === 2026 ? 0.55 : 1));
    svg.append('g').selectAll('text').data(urut).join('text').attr('x', lw - 8).attr('y', (d) => y(d) + y.bandwidth() / 2 + 4).attr('text-anchor', 'end')
      .style('fill', SA.C.fg).text((d) => (d.length > (lw / 6.2) ? d.slice(0, Math.floor(lw / 6.2) - 1) + '…' : d));
    svg.append('g').attr('transform', `translate(0,${H - 22})`).selectAll('text').data(tahun.filter((t, i) => W > 520 || i % 2 === 0)).join('text')
      .attr('x', (d) => x(d) + x.bandwidth() / 2).attr('y', 12).attr('text-anchor', 'middle').text((d) => (d === 2026 ? '2026*' : d));
    SA.dekat(svg, el, rows, (d) => x(d.t) + x.bandwidth() / 2, (d) => y(d.b) + y.bandwidth() / 2, (d) => ({ t: d.b + ' · ' + d.t, l: [['ER per 1.000 karya', SA.f.n1(d.v)], ['Karya yang mengutip paper AI', SA.f.n0(d.n)], ['Semua karya bidang', SA.f.n0(d.N)]] }), 12);
  });
  dash.draw('er', (el) => {
    const g = SA.ambil(el, ['t11']); if (!g) return;
    const rows = g[0].slice().sort((a, b) => Number(b.rerata_pasca) - Number(a.rerata_pasca)).slice(0, 14);
    SA.bars(el, rows, {
      label: (r) => r.bidang, val: (r) => Number(r.rerata_pasca), tick: (r) => Number(r.rerata_pra), lw: '40%',
      fmt: (v) => SA.f.n1(v),
      color: (r) => (r.kelompok === 'teknis' ? SA.C.sky : SA.C.amber),
      tip: (r) => ({ t: r.bidang, l: [['Rerata sebelum ChatGPT', SA.f.n1(Number(r.rerata_pra))], ['Rerata sesudah ChatGPT', SA.f.n1(Number(r.rerata_pasca))], ['ER 2025', SA.f.n1(Number(r.er_2025))]] }),
    });
  });

  window.SA_bidang = window.SA_bidang || 'Engineering';
  dash.draw('pilih_bidang', (sel) => {
    const d = dash.data('tren_bidang');
    const nama = d.status === 'ok' ? Array.from(new Set(d.data.map((r) => r.bidang))).sort() : [];
    sel.replaceChildren(...nama.map((n) => new Option(n, n)));
    if (nama.length) sel.value = nama.includes(window.SA_bidang) ? window.SA_bidang : nama[0];
    sel.onchange = () => { window.SA_bidang = sel.value; dash.draw('tren'); };
  });
  dash.draw('tren', (el) => {
    const g = SA.ambil(el, ['tren_bidang']); if (!g) return;
    el.replaceChildren();
    const b = window.SA_bidang;
    const rows = g[0].filter((r) => r.bidang === b).map((r) => ({ t: Number(r.tahun), p: Number(r.proporsi), s: Number(r.sitasi), k: Number(r.rank) })).sort((a, c) => a.t - c.t);
    if (!rows.length) { el.append(SA.mk('p', 'sa-sub', 'Tidak ada data untuk bidang ini.')); return; }
    const { svg, W, H } = SA.svg(el, 250, 'Porsi sitasi ' + b + ' per tahun, 2016–2026');
    const m = { t: 24, r: 16, b: 28, l: 44 };
    const x = d3.scaleLinear().domain([2016, 2026]).range([m.l, W - m.r]);
    const y = d3.scaleLinear().domain([0, d3.max(rows, (d) => d.p) * 1.2]).nice().range([H - m.b, m.t]);
    svg.append('rect').attr('x', x(2022.5)).attr('y', m.t).attr('width', W - m.r - x(2022.5)).attr('height', H - m.b - m.t).attr('fill', 'rgba(242,177,52,.08)');
    svg.append('text').attr('x', x(2022.5) + 6).attr('y', m.t + 13).text('Sesudah ChatGPT').style('fill', SA.C.amber);
    svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`)
      .call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat((v) => SA.f.n0(v) + '%'))
      .call((s) => s.select('.domain').remove()).call((s) => s.selectAll('text').attr('x', -8));
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`)
      .call(d3.axisBottom(x).ticks(W < 480 ? 5 : 11).tickFormat(d3.format('d')).tickSizeOuter(0));
    const line = d3.line().x((d) => x(d.t)).y((d) => y(d.p));
    svg.append('path').attr('d', line(rows.filter((d) => d.t <= 2025))).attr('fill', 'none').attr('stroke', SA.C.amber).attr('stroke-width', 2);
    svg.append('path').attr('d', line(rows.filter((d) => d.t >= 2025))).attr('fill', 'none').attr('stroke', SA.C.amber).attr('stroke-width', 2).attr('stroke-dasharray', '4 4');
    svg.append('g').selectAll('circle').data(rows).join('circle').attr('cx', (d) => x(d.t)).attr('cy', (d) => y(d.p)).attr('r', 4.5)
      .attr('fill', (d) => (d.t === 2026 ? SA.C.panel : SA.C.amber)).attr('stroke', (d) => (d.t === 2026 ? SA.C.amber : SA.C.panel)).attr('stroke-width', 2);
    svg.append('g').selectAll('text').data(rows.filter((d) => d.t === 2016 || d.t === 2022 || d.t === 2025)).join('text')
      .attr('x', (d) => x(d.t)).attr('y', (d) => y(d.p) - 11).attr('text-anchor', 'middle').style('fill', SA.C.fg).text((d) => SA.fmt('pct1', d.p));
    const tip = SA.tip(el);
    const cross = svg.append('line').attr('y1', m.t).attr('y2', H - m.b).attr('stroke', 'rgba(241,234,217,.35)').style('opacity', 0);
    svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b).attr('fill', 'transparent')
      .on('pointermove', (e) => {
        const t = Math.round(x.invert(d3.pointer(e)[0]));
        const d = rows.find((r) => r.t === t); if (!d) return;
        cross.attr('x1', x(t)).attr('x2', x(t)).style('opacity', 1);
        tip.show(e, b + ' · ' + t + (t === 2026 ? ' (belum lengkap)' : ''), [['Porsi', SA.fmt('pct2', d.p)], ['Sitasi', SA.f.n0(d.s)], ['Peringkat', SA.f.n0(d.k)]]);
      })
      .on('pointerleave', () => { cross.style('opacity', 0); tip.hide(); });
    el.append(tip.node);
  });

  // ---------- RQ3 ----------
  dash.draw('jaringan', (el) => {
    const p = window.SA_periode;
    const g = SA.ambil(el, ['net_' + p + '_nodes', 'net_' + p + '_edges']); if (!g) return;
    el.replaceChildren();
    const nodes = g[0], edges = g[1];
    const W = el.clientWidth || 640, H = Math.round(Math.min(Math.max(W * 0.6, 320), 560)), pad = 22;
    const sx = d3.scaleLinear().domain(d3.extent(nodes, (n) => Number(n.x))).range([pad, W - pad]);
    const sy = d3.scaleLinear().domain(d3.extent(nodes, (n) => Number(n.y))).range([H - pad, pad]);
    const r = d3.scaleSqrt().domain([0, d3.max(nodes, (n) => Number(n.sitasi))]).range([2, Math.max(9, W / 48)]);
    const byId = new Map(nodes.map((n) => [n.Id, n]));
    const X = (n) => sx(Number(n.x)), Y = (n) => sy(Number(n.y));
    const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('height', H).attr('role', 'img')
      .attr('aria-label', 'Jaringan ' + nodes.length + ' subbidang pengutip, diwarnai menurut komunitas K1 sampai K3');
    svg.append('g').selectAll('line').data(edges.filter((e) => byId.has(e.Source) && byId.has(e.Target))).join('line')
      .attr('x1', (e) => X(byId.get(e.Source))).attr('y1', (e) => Y(byId.get(e.Source)))
      .attr('x2', (e) => X(byId.get(e.Target))).attr('y2', (e) => Y(byId.get(e.Target)))
      .attr('stroke', SA.C.cream).attr('stroke-opacity', 0.08).attr('stroke-width', 0.8);
    svg.append('g').selectAll('circle').data(nodes.slice().sort((a, b) => Number(a.sitasi) - Number(b.sitasi))).join('circle')
      .attr('cx', X).attr('cy', Y).attr('r', (n) => r(Number(n.sitasi)))
      .attr('fill', (n) => SA.K[n.kelompok] || SA.C.muted).attr('fill-opacity', 0.9).attr('stroke', SA.C.panel).attr('stroke-width', 1.5);
    const ai = nodes.find((n) => n.Label === 'Artificial Intelligence');
    if (ai) svg.append('circle').attr('cx', X(ai)).attr('cy', Y(ai)).attr('r', r(Number(ai.sitasi)) + 4).attr('fill', 'none').attr('stroke', SA.C.fg).attr('stroke-width', 2);
    const label = nodes.slice().sort((a, b) => Number(b.sitasi) - Number(a.sitasi)).slice(0, 6);
    if (ai && !label.includes(ai)) label.push(ai);
    svg.append('g').selectAll('text').data(label).join('text')
      .attr('x', (n) => (X(n) > W * 0.7 ? X(n) - r(Number(n.sitasi)) - 6 : X(n) + r(Number(n.sitasi)) + 6)).attr('y', (n) => Y(n) + 4)
      .attr('text-anchor', (n) => (X(n) > W * 0.7 ? 'end' : 'start'))
      .style('fill', SA.C.fg).style('font-size', '11.5px').style('paint-order', 'stroke').style('stroke', SA.C.panel).style('stroke-width', '3px').text((n) => n.Label);
    SA.dekat(svg, el, nodes, X, Y, (n) => ({ t: n.Label, l: [['Bidang', n.bidang], ['Komunitas', n.kelompok], ['Sitasi', SA.f.n0(Number(n.sitasi))]] }), 24);
  });
  dash.draw('komunitas', (el) => {
    const g = SA.ambil(el, ['t13']); if (!g) return;
    el.replaceChildren();
    g[0].filter((r) => r.periode === window.SA_periode).sort((a, b) => a.kelompok.localeCompare(b.kelompok)).forEach((r) => {
      const d = SA.mk('div'); d.style.setProperty('--c', SA.K[r.kelompok] || SA.C.muted);
      const h = SA.mk('div', 'h'); h.append(SA.mk('b', null, r.kelompok), SA.mk('span', null, SA.f.n0(Number(r.jumlah_subbidang)) + ' subbidang'));
      const besar = String(r.anggota_terbesar).split(';').slice(0, 2).map((s) => s.trim()).join(', ');
      d.append(h, SA.mk('div', 'p', SA.fmt('pct1', r.porsi_sitasi_persen)), SA.mk('p', null, 'porsi sitasi · ' + r.nama_otomatis), SA.mk('p', null, 'Terbesar: ' + besar));
      el.append(d);
    });
  });
  dash.draw('sankey', (el) => {
    const g = SA.ambil(el, ['keanggotaan']); if (!g) return;
    el.replaceChildren();
    const K = ['K1', 'K2', 'K3'];
    const rows = g[0].filter((r) => K.includes(r.kelompok_pasca));
    const kiri = K.concat(['baru']);
    const alir = [];
    kiri.forEach((a) => K.forEach((b) => {
      const isi = rows.filter((r) => (K.includes(r.kelompok_pra) ? r.kelompok_pra : 'baru') === a && r.kelompok_pasca === b);
      if (isi.length) alir.push({ a, b, n: isi.length, contoh: isi.sort((p, q) => Number(q.sitasi) - Number(p.sitasi)).slice(0, 3).map((r) => r.subbidang) });
    }));
    const { svg, W, H } = SA.svg(el, 300, 'Aliran subbidang antarkomunitas dari sebelum ke sesudah ChatGPT');
    const tot = rows.length, gap = 10, m = { t: 22, b: 8 }, nw = 14;
    const sc = (H - m.t - m.b - gap * 3) / tot;
    const xl = W < 480 ? 40 : 90, xr = W - (W < 480 ? 40 : 90);
    const posisi = (list, kunci) => { let y = m.t; const o = {}; list.forEach((k) => { const n = alir.filter((f) => f[kunci] === k).reduce((s, f) => s + f.n, 0); o[k] = { y, h: n * sc, n, off: 0 }; y += n * sc + (n ? gap : 0); }); return o; };
    const L = posisi(kiri, 'a'), R = posisi(K, 'b');
    const warnaK = (k) => SA.K[k] || SA.C.muted;
    const tip = SA.tip(el);
    alir.sort((p, q) => kiri.indexOf(p.a) - kiri.indexOf(q.a) || K.indexOf(p.b) - K.indexOf(q.b)).forEach((f) => {
      const h = f.n * sc, y0 = L[f.a].y + L[f.a].off + h / 2, y1 = R[f.b].y + R[f.b].off + h / 2;
      L[f.a].off += h; R[f.b].off += h;
      const mx = (xl + nw + xr) / 2;
      svg.append('path').attr('d', `M${xl + nw},${y0} C${mx},${y0} ${mx},${y1} ${xr},${y1}`).attr('fill', 'none')
        .attr('stroke', f.a === f.b ? warnaK(f.a) : SA.C.fg).attr('stroke-opacity', f.a === f.b ? 0.35 : 0.55).attr('stroke-width', Math.max(1, h))
        .on('pointerenter pointermove', (e) => tip.show(e, (f.a === 'baru' ? 'Baru aktif' : f.a) + ' → ' + f.b, [['Subbidang', SA.f.n0(f.n)], ['Contoh', f.contoh.join(', ')]]))
        .on('pointerleave', () => tip.hide());
    });
    const kotak = (o, x, kanan) => Object.entries(o).forEach(([k, v]) => {
      if (!v.n) return;
      svg.append('rect').attr('x', x).attr('y', v.y).attr('width', nw).attr('height', v.h).attr('rx', 3).attr('fill', warnaK(k));
      svg.append('text').attr('x', kanan ? x + nw + 6 : x - 6).attr('y', v.y + v.h / 2 + 4).attr('text-anchor', kanan ? 'start' : 'end').style('fill', SA.C.fg)
        .text((k === 'baru' ? 'baru' : k) + ' · ' + v.n);
    });
    kotak(L, xl, false); kotak(R, xr, true);
    svg.append('text').attr('x', xl + nw / 2).attr('y', 12).attr('text-anchor', 'middle').text('Sebelum');
    svg.append('text').attr('x', xr + nw / 2).attr('y', 12).attr('text-anchor', 'middle').text('Sesudah');
    el.append(tip.node);
  });
  dash.draw('pindah', (el) => {
    const g = SA.ambil(el, ['subbidang_pindah']); if (!g) return;
    el.replaceChildren();
    g[0].slice(0, 10).forEach((r) => {
      const c = SA.mk('div', 'sa-chip');
      const a = SA.mk('i'); a.style.background = SA.K[r.kelompok_pra]; const b = SA.mk('i'); b.style.background = SA.K[r.kelompok_pasca];
      c.append(SA.mk('b', null, r.subbidang), a, SA.mk('span', null, r.kelompok_pra + ' → ' + r.kelompok_pasca), b, SA.mk('small', null, SA.ringkas(r.sitasi) + ' sitasi'));
      el.append(c);
    });
  });
  dash.draw('sentral', (el) => {
    const g = SA.ambil(el, ['t15']); if (!g) return;
    el.replaceChildren();
    const pts = g[0].map((r) => ({ b: r.bidang, s: Number(r.sitasi), e: Number(r.eigenvector), bt: Number(r.betweenness_backbone), k: r.kelompok, pk: Number(r.peringkat_eigenvector) }));
    const { svg, W, H } = SA.svg(el, 320, 'Jumlah sitasi bidang terhadap eigenvector centrality');
    const m = { t: 16, r: 18, b: 40, l: 44 };
    const x = d3.scaleLog().domain(d3.extent(pts, (d) => Math.max(1, d.s))).nice().range([m.l, W - m.r]);
    const y = d3.scaleLinear().domain([0, 0.38]).range([H - m.b, m.t]);
    const r = d3.scaleSqrt().domain([0, d3.max(pts, (d) => d.bt)]).range([4, 14]);
    svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickSize(-(W - m.l - m.r)).tickFormat(SA.f.n1)).call((s) => s.select('.domain').remove());
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(W < 480 ? 3 : 6, '~s'));
    svg.append('text').attr('x', W - m.r).attr('y', H - 6).attr('text-anchor', 'end').text('Jumlah sitasi (skala log) →');
    svg.append('text').attr('x', m.l - 38).attr('y', 10).text('Sentralitas (eigenvector) ↑');
    svg.append('g').selectAll('circle').data(pts).join('circle').attr('cx', (d) => x(Math.max(1, d.s))).attr('cy', (d) => y(d.e)).attr('r', (d) => r(d.bt))
      .attr('fill', (d) => SA.K[d.k] || SA.C.muted).attr('fill-opacity', 0.85).attr('stroke', SA.C.panel).attr('stroke-width', 1.5);
    const lab = pts.filter((d) => d.pk === 1 || d.pk === 3 || d.b === 'Decision Sciences' || d.b === 'Nursing');
    svg.append('g').selectAll('text').data(lab).join('text').attr('x', (d) => (x(Math.max(1, d.s)) > W * 0.62 ? x(Math.max(1, d.s)) - r(d.bt) - 5 : x(Math.max(1, d.s)) + r(d.bt) + 5)).attr('y', (d) => y(d.e) + 4)
      .attr('text-anchor', (d) => (x(Math.max(1, d.s)) > W * 0.62 ? 'end' : 'start')).style('fill', SA.C.fg).style('paint-order', 'stroke').style('stroke', SA.C.panel).style('stroke-width', '3px').text((d) => d.b);
    SA.dekat(svg, el, pts, (d) => x(Math.max(1, d.s)), (d) => y(d.e), (d) => ({ t: d.b, l: [['Komunitas', d.k], ['Sitasi', SA.f.n0(d.s)], ['Eigenvector', SA.f.n3(d.e) + ' (peringkat ' + d.pk + ')'], ['Betweenness', SA.f.n3(d.bt)]] }));
  });
})();
