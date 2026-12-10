(function () {
  const SA = window.SA;

  // ---------- Perhitungan ----------
  dash.calc('kpi', {
    title: 'Angka ringkas data penelitian',
    description: 'Angka dari kolom nilai ringkasan data penelitian; teks seperti "236,045 (82.6%)" diubah menjadi bilangan.',
    inputs: ['t02'],
    fn: (t02) => {
      const angka = (re, ke) => {
        const r = t02.find((x) => re.test(String(x.komponen).trim()));
        if (!r) return null;
        const m = String(r.nilai).replace(/,/g, '').match(/\d+(\.\d+)?/g);
        return m && m[ke || 0] != null ? +m[ke || 0] : null;
      };
      return [
        { ukuran: 'jurnal', angka: angka(/^Jurnal AI/) },
        { ukuran: 'artikel', angka: angka(/^Artikel AI/) },
        { ukuran: 'penulis', angka: angka(/^Penulis AI/) },
        { ukuran: 'relasi_mentah', angka: angka(/^Relasi sitasi mentah/) },
        { ukuran: 'relasi_bersih', angka: angka(/^Relasi sitasi bersih/) },
        { ukuran: 'pengutip', angka: angka(/^Karya pengutip/) },
        { ukuran: 'paper_dikutip', angka: angka(/^Paper AI yang dikutip/) },
        { ukuran: 'paper_dikutip_persen', angka: angka(/^Paper AI yang dikutip/, 1) },
        { ukuran: 'subbidang', angka: angka(/^Subbidang/) },
        { ukuran: 'bidang', angka: angka(/^Bidang pengutip/) },
      ];
    },
  });
  dash.calc('porsi_nonteknis', {
    title: 'Porsi sitasi dari bidang non-teknis',
    description: 'Jumlah porsi sitasi bidang berkelompok non-teknis (selain Computer Science dan Engineering).',
    inputs: ['t09'],
    fn: (t09) => t09.filter((r) => r.kelompok === 'non-teknis').reduce((s, r) => s + Number(r.persen), 0),
  });
  dash.calc('ci_lebar', {
    title: 'Lebar interval bootstrap Rao–Stirling, 10 paper teratas',
    description: 'Batas atas dikurangi batas bawah interval 95% sepuluh paper teratas; nilai terkecil dan terbesar.',
    inputs: ['t04'],
    fn: (t04) => {
      const w = t04.map((r) => Number(r.rs_ci_high) - Number(r.rs_ci_low));
      return [{ ukuran: 'min', nilai: Math.min(...w) }, { ukuran: 'max', nilai: Math.max(...w) }];
    },
  });
  dash.calc('kuadran_persen', {
    title: 'Porsi paper di setiap kuadran',
    description: 'Jumlah paper satu kuadran dibagi jumlah paper keempat kuadran, dalam persen.',
    inputs: ['t05'],
    fn: (t05) => {
      const tot = t05.reduce((s, r) => s + Number(r.jumlah_paper), 0);
      return t05.map((r) => ({ kuadran: r.kuadran, persen: (Number(r.jumlah_paper) / tot) * 100 }));
    },
  });
  dash.calc('kuadran_total', {
    title: 'Jumlah paper di peta kuadran',
    description: 'Jumlah paper di keempat kuadran.',
    inputs: ['t05'],
    fn: (t05) => t05.reduce((s, r) => s + Number(r.jumlah_paper), 0),
  });
  dash.calc('rasio_cs_faster', {
    title: 'Kelipatan sitasi Faster R-CNN dibanding paper peringkat 1',
    description: 'Sitasi paper dengan sitasi terbanyak dibagi sitasi paper peringkat 1 lintas bidang.',
    inputs: ['t06', 't04'],
    fn: (t06, t04) => (t06.length && t04.length ? Number(t06[0].sitasi) / Number(t04[0].sitasi) : null),
  });
  dash.calc('lstm_memimpin', {
    title: 'Berapa tahun LSTM: A Search Space Odyssey memimpin',
    description: 'Jumlah tahun pengutip yang dipimpin paper LSTM: A Search Space Odyssey.',
    inputs: ['pemimpin_tahun'],
    fn: (rows) => rows.filter((r) => String(r.nama).startsWith('LSTM')).length,
  });

  // ---------- Angka di dalam teks ----------
  dash.draw('v', (el) => {
    const id = el.dataset.source, f = el.dataset.field, d = dash.data(id);
    if (d.status !== 'ok') { el.textContent = '—'; if (d.status !== 'loading') el.classList.remove('dash-skeleton'); return; }
    el.classList.remove('dash-skeleton');
    let v = null;
    if (!f) v = d.data;
    else {
      let row;
      if (el.dataset.row != null) row = d.data[Number(el.dataset.row)];
      else {
        const syarat = String(el.dataset.where || '').split('&').map((p) => { const i = p.indexOf('='); return [decodeURIComponent(p.slice(0, i)), decodeURIComponent(p.slice(i + 1))]; });
        row = d.data.find((r) => syarat.every(([k, val]) => String(r[k]) === val));
      }
      v = row ? row[f] : null;
    }
    el.textContent = v == null || v === '' ? '—' : SA.fmt(el.dataset.fmt || 'n0', v);
  });

  // ---------- Data ----------
  const NAMA_CEK = { duplicate: 'Pasangan ganda', invalid_year: 'Tahun tidak valid', missing_field: 'Bidang kosong', unknown_authors: 'Penulis tanpa ID', self_citation: 'Self-citation', tipe_tidak_diizinkan: 'Tipe karya lain' };
  dash.draw('corong', (el) => {
    const g = SA.ambil(el, ['t01']); if (!g) return;
    el.replaceChildren();
    const raw = g[0].find((r) => r.kode === 'raw'), bersih = g[0].find((r) => r.kode === 'retained');
    if (!raw || !bersih) return;
    const total = Number(raw.jumlah_relasi);
    let sisa = total;
    const tip = SA.tip(el);
    const tambah = (label, nilai, buang, kelas) => {
      const row = SA.mk('div', 'sa-fun' + (kelas ? ' ' + kelas : ''));
      const bar = SA.mk('div', 'b'); bar.style.width = Math.max(2, (nilai / total) * 100) + '%';
      bar.append(SA.mk('span', 'v', SA.ringkas(nilai)));
      const lb = SA.mk('div', 'l'); lb.append(SA.mk('b', null, label));
      if (buang != null) lb.append(SA.mk('span', null, '− ' + SA.f.n0(buang)));
      row.append(lb, SA.mk('div', 'w')); row.lastChild.append(bar);
      SA.pasangTip(row, tip, () => ({ t: label, l: [['Relasi tersisa', SA.f.n0(nilai)], ['Bagian dari mentah', SA.fmt('pct1', (nilai / total) * 100)]].concat(buang != null ? [['Dibuang di tahap ini', SA.f.n0(buang)]] : []) }));
      el.append(row);
    };
    tambah('Relasi mentah', total, null, 'awal');
    g[0].filter((r) => NAMA_CEK[r.kode] && Number(r.jumlah_relasi) > 0).forEach((r) => { sisa -= Number(r.jumlah_relasi); tambah(NAMA_CEK[r.kode], sisa, Number(r.jumlah_relasi), r.kode === 'self_citation' ? 'hi' : ''); });
    tambah('Relasi bersih dianalisis', Number(bersih.jumlah_relasi), null, 'akhir');
    el.append(tip.node);
  });
  dash.draw('tipe', (el) => {
    const g = SA.ambil(el, ['tipe_pengutip']); if (!g) return;
    el.replaceChildren();
    const pakai = g[0].filter((r) => r.dihitung === 'True');
    const buang = g[0].filter((r) => r.dihitung !== 'True').reduce((s, r) => s + Number(r.jumlah), 0);
    const rows = pakai.map((r) => ({ n: r.tipe_pengutip, v: Number(r.jumlah) })).concat([{ n: 'tipe lain (dibuang)', v: buang }]);
    const warna = [SA.C.sky, SA.C.amber, SA.C.mint, SA.C.lilac, 'rgba(241,234,217,.18)'];
    const { svg, W, H } = SA.svg(el, 220, 'Komposisi tipe karya pengutip');
    const R = Math.min(100, H / 2 - 6), cx = Math.min(W / 2, R + 10);
    const arcs = d3.pie().sort(null).value((d) => d.v)(rows);
    const tot = d3.sum(rows, (d) => d.v);
    const tip = SA.tip(el);
    svg.append('g').attr('transform', `translate(${cx},${H / 2})`).selectAll('path').data(arcs).join('path')
      .attr('d', d3.arc().innerRadius(R * 0.62).outerRadius(R).padAngle(0.012).cornerRadius(3)).attr('fill', (d, i) => warna[i % warna.length])
      .on('pointerenter pointermove', (e, d) => tip.show(e, d.data.n, [['Jumlah relasi', SA.f.n0(d.data.v)], ['Porsi', SA.fmt('pct1', (d.data.v / tot) * 100)]]))
      .on('pointerleave', () => tip.hide());
    svg.append('text').attr('x', cx).attr('y', H / 2 - 2).attr('text-anchor', 'middle').style('fill', SA.C.fg).style('font-size', '22px').style('font-family', 'var(--font-anthropic-serif)').text(SA.fmt('pct0', (rows[0].v / tot) * 100));
    svg.append('text').attr('x', cx).attr('y', H / 2 + 16).attr('text-anchor', 'middle').text(rows[0].n);
    if (W > 380) {
      const lg = svg.append('g').attr('transform', `translate(${cx + R + 24},${H / 2 - rows.length * 13})`);
      rows.forEach((r, i) => {
        const gg = lg.append('g').attr('transform', `translate(0,${i * 26})`);
        gg.append('rect').attr('width', 10).attr('height', 10).attr('rx', 3).attr('y', -9).attr('fill', warna[i % warna.length]);
        gg.append('text').attr('x', 16).style('fill', SA.C.fg).text(r.n + ' · ' + SA.fmt('pct1', (r.v / tot) * 100));
      });
    }
    el.append(tip.node);
  });
  dash.draw('jurnal', (el) => {
    const g = SA.ambil(el, ['jurnal_ai']); if (!g) return;
    el.replaceChildren();
    const rows = g[0].map((r) => ({ j: r.jurnal, q: r.kuartil, a: Number(r.artikel), s: Number(r.sitasi_bersih), p: Number(r.sitasi_per_artikel) })).filter((r) => r.a > 0 && r.p > 0);
    const { svg, W, H } = SA.svg(el, 340, 'Jurnal AI: jumlah artikel terhadap sitasi per artikel');
    const m = { t: 30, r: 18, b: 40, l: 46 };
    const x = d3.scaleLog().domain(d3.extent(rows, (d) => d.a)).nice().range([m.l, W - m.r]);
    const y = d3.scaleLog().domain(d3.extent(rows, (d) => d.p)).nice().range([H - m.b, m.t]);
    const r = d3.scaleSqrt().domain([0, d3.max(rows, (d) => d.s)]).range([2, 18]);
    svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5, '~s').tickSize(-(W - m.l - m.r))).call((s) => s.select('.domain').remove());
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(W < 480 ? 3 : 6, '~s'));
    svg.append('text').attr('x', W - m.r).attr('y', H - 6).attr('text-anchor', 'end').text('Jumlah artikel (skala log) →');
    svg.append('text').attr('x', m.l - 40).attr('y', 10).text('Sitasi per artikel ↑');
    svg.append('g').selectAll('circle').data(rows.slice().sort((a, b) => b.s - a.s)).join('circle')
      .attr('cx', (d) => x(d.a)).attr('cy', (d) => y(d.p)).attr('r', (d) => r(d.s))
      .attr('fill', (d) => (d.q === 'Q1' ? SA.C.amber : SA.C.sky)).attr('fill-opacity', 0.72).attr('stroke', SA.C.panel).attr('stroke-width', 1.5);
    const label = rows.slice().sort((a, b) => b.p - a.p).slice(0, 2).concat(rows.slice().sort((a, b) => b.a - a.a).slice(0, 1));
    svg.append('g').selectAll('text').data(label).join('text')
      .attr('x', (d) => (x(d.a) > W * 0.65 ? x(d.a) - r(d.s) - 6 : x(d.a) + r(d.s) + 6)).attr('y', (d) => y(d.p) + 4)
      .attr('text-anchor', (d) => (x(d.a) > W * 0.65 ? 'end' : 'start')).style('fill', SA.C.fg).style('paint-order', 'stroke').style('stroke', SA.C.panel).style('stroke-width', '3px')
      .text((d) => SA.pendek(d.j, 34));
    SA.dekat(svg, el, rows, (d) => x(d.a), (d) => y(d.p), (d) => ({ t: d.j, l: [['Kuartil', d.q], ['Artikel', SA.f.n0(d.a)], ['Sitasi bersih', SA.f.n0(d.s)], ['Sitasi per artikel', SA.f.n1(d.p)]] }));
  });

  // ---------- RQ1 ----------
  function ciMini(v, a, b, dom) {
    const w = 72, h = 12, sx = (x) => ((x - dom[0]) / (dom[1] - dom[0])) * w;
    const svg = d3.create('svg').attr('width', w).attr('height', h).attr('class', 'sa-cibar').attr('role', 'img')
      .attr('aria-label', 'Interval 95% ' + SA.f.n3(a) + ' sampai ' + SA.f.n3(b));
    svg.append('line').attr('x1', 0).attr('x2', w).attr('y1', h / 2).attr('y2', h / 2).attr('stroke', 'rgba(241,234,217,.15)');
    svg.append('line').attr('x1', sx(a)).attr('x2', sx(b)).attr('y1', h / 2).attr('y2', h / 2).attr('stroke', SA.C.amber).attr('stroke-width', 4).attr('stroke-linecap', 'round');
    svg.append('circle').attr('cx', sx(v)).attr('cy', h / 2).attr('r', 2.5).attr('fill', SA.C.cream);
    return svg.node();
  }
  dash.draw('t04', (tb) => {
    const g = SA.ambil(tb, ['t04'], true); if (!g) return;
    tb.replaceChildren();
    const rows = g[0].slice().sort((a, b) => Number(a.peringkat_utama) - Number(b.peringkat_utama));
    const dom = [Math.floor(Math.min(...rows.map((r) => Number(r.rs_ci_low))) * 20) / 20, Math.ceil(Math.max(...rows.map((r) => Number(r.rs_ci_high))) * 20) / 20];
    const mx = Math.max(...rows.map((r) => Number(r.skor)));
    rows.forEach((r) => {
      const tr = SA.mk('tr'); tr.dataset.key = SA.enc(r.peringkat_utama);
      const ttl = SA.td(r.judul, 'ttl'); ttl.append(SA.mk('small', null, r.jurnal + ' · ' + r.tahun_terbit));
      const tp = SA.mk('td'); tp.append(SA.pill(r.tipe, r.tipe === 'review' ? 'ok' : ''));
      const rs = SA.mk('td'); rs.style.whiteSpace = 'nowrap';
      rs.append(document.createTextNode(SA.f.n3(Number(r.rao_stirling))), ciMini(Number(r.rao_stirling), Number(r.rs_ci_low), Number(r.rs_ci_high), dom));
      const sk = SA.mk('td', 'r sa-skor'); const b = SA.mk('span', 'bb'); b.style.width = (Number(r.skor) / mx) * 100 + '%'; sk.append(b, SA.mk('span', 'vv', SA.f.n3(Number(r.skor))));
      tr.append(SA.td(SA.f.n0(Number(r.peringkat_utama)), 'rk'), ttl, tp, SA.td(SA.f.n0(Number(r.sitasi)), 'r'), rs, SA.td(SA.f.n0(Number(r.n_subbidang)), 'r'), sk);
      tb.append(tr);
    });
  });
  dash.draw('sebar', (el) => {
    const g = SA.ambil(el, ['t04', 't06', 'parameter']); if (!g) return;
    el.replaceChildren();
    const medRow = g[2].find((r) => r.kunci === 'median_rs');
    const pts = [];
    g[0].forEach((r) => pts.push({ j: r.judul, c: Number(r.sitasi), rs: Number(r.rao_stirling), k: Number(r.peringkat_utama), grp: 'skor' }));
    g[1].forEach((r) => { if (!pts.some((p) => p.j === r.judul)) pts.push({ j: r.judul, c: Number(r.sitasi), rs: Number(r.rao_stirling), k: Number(r.peringkat_utama), grp: 'sitasi' }); });
    const { svg, W, H } = SA.svg(el, 330, 'Sitasi terhadap keragaman pengutip untuk 10 paper skor tertinggi dan 10 paper sitasi terbanyak');
    const m = { t: 18, r: 18, b: 40, l: 44 };
    const x = d3.scaleLog().domain([1500, 80000]).range([m.l, W - m.r]);
    const y = d3.scaleLinear().domain([0.3, 0.85]).range([H - m.b, m.t]);
    svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat(SA.f.n1)).call((s) => s.select('.domain').remove());
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(W < 480 ? 3 : 5, '~s'));
    svg.append('text').attr('x', W - m.r).attr('y', H - 6).attr('text-anchor', 'end').text('Jumlah sitasi (skala log) →');
    svg.append('text').attr('x', m.l - 38).attr('y', 10).text('Keragaman pengutip (Rao–Stirling) ↑');
    if (medRow) {
      const yy = y(Number(medRow.nilai));
      svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', yy).attr('y2', yy).attr('stroke', SA.C.cream).attr('stroke-dasharray', '4 4').attr('stroke-opacity', 0.6);
      svg.append('text').attr('x', W - m.r).attr('y', yy - 6).attr('text-anchor', 'end').text('median semua paper');
    }
    svg.append('g').selectAll('circle').data(pts).join('circle').attr('cx', (d) => x(d.c)).attr('cy', (d) => y(d.rs)).attr('r', 7)
      .attr('fill', (d) => (d.grp === 'skor' ? SA.C.amber : SA.C.sky)).attr('stroke', SA.C.panel).attr('stroke-width', 2);
    const lab = pts.filter((d) => d.k === 1 || d.c === d3.max(pts, (p) => p.c));
    svg.append('g').selectAll('text').data(lab).join('text').attr('x', (d) => (x(d.c) > W * 0.6 ? x(d.c) - 11 : x(d.c) + 11)).attr('y', (d) => y(d.rs) + 4)
      .attr('text-anchor', (d) => (x(d.c) > W * 0.6 ? 'end' : 'start')).style('fill', SA.C.fg).style('paint-order', 'stroke').style('stroke', SA.C.panel).style('stroke-width', '3px').text((d) => SA.pendek(d.j, 30));
    SA.dekat(svg, el, pts, (d) => x(d.c), (d) => y(d.rs), (d) => ({ t: d.j, l: [['Sitasi', SA.f.n0(d.c)], ['Rao–Stirling', SA.f.n3(d.rs)], ['Peringkat skor', SA.f.n0(d.k)]] }));
  });
  dash.draw('timeline', (el) => {
    const g = SA.ambil(el, ['pemimpin_tahun']); if (!g) return;
    el.replaceChildren();
    const nama = Array.from(new Set(g[0].map((r) => r.nama)));
    const pal = [SA.C.muted, SA.C.lilac, SA.C.mint, SA.C.amber, SA.C.sky, SA.C.coral, SA.C.lime, SA.C.cream];
    const warna = new Map(nama.map((n, i) => [n, pal[i % pal.length]]));
    const tip = SA.tip(el);
    g[0].forEach((r) => {
      const d = SA.mk('div', 'sa-tl' + (Number(r.tahun) >= 2023 ? ' pasca' : '')); d.style.setProperty('--c', warna.get(r.nama));
      d.append(SA.mk('span', 'y', r.tahun + (r.tahun === '2026' ? '*' : '')), SA.mk('span', 'n', SA.pendek(r.nama, 34)), SA.mk('span', 's', 'skor ' + SA.f.n2(Number(r.skor))));
      SA.pasangTip(d, tip, () => ({ t: r.nama, l: [['Tahun pengutip', r.tahun], ['Skor', SA.f.n3(Number(r.skor))], ['Sitasi bersih tahun itu', SA.f.n0(Number(r.sitasi))]] }));
      el.append(d);
    });
    el.append(tip.node);
  });
  dash.draw('naik', (el) => {
    const g = SA.ambil(el, ['kenaikan_paper']); if (!g) return;
    el.replaceChildren();
    const rows = g[0].slice().sort((a, b) => Number(b.perubahan) - Number(a.perubahan)).slice(0, 8).map((r) => ({ n: r.nama, a: Number(r.pra), b: Number(r.pasca) }));
    const { svg, W, H } = SA.svg(el, 330, 'Kenaikan rerata skor tahunan paper dari sebelum ke sesudah ChatGPT');
    const lw = Math.min(250, W * 0.48), m = { t: 26, b: 14, l: 44 };
    const x0 = m.l, x1 = W - lw - 20;
    const y = d3.scaleLinear().domain([Math.floor(d3.min(rows, (d) => d.a) * 2) / 2, Math.ceil(d3.max(rows, (d) => d.b) * 2) / 2]).range([H - m.b, m.t]);
    svg.append('g').attr('class', 'grid').attr('transform', `translate(${x0},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(x1 - x0)).tickFormat(SA.f.n1)).call((s) => s.select('.domain').remove());
    svg.append('text').attr('x', x0).attr('y', 12).attr('text-anchor', 'middle').style('fill', SA.C.fg).text('Sebelum');
    svg.append('text').attr('x', x1).attr('y', 12).attr('text-anchor', 'middle').style('fill', SA.C.amber).text('Sesudah');
    const gg = svg.append('g').selectAll('g').data(rows).join('g');
    gg.append('line').attr('x1', x0).attr('x2', x1).attr('y1', (d) => y(d.a)).attr('y2', (d) => y(d.b)).attr('stroke', (d, i) => (i === 0 ? SA.C.amber : SA.C.sky)).attr('stroke-width', (d, i) => (i === 0 ? 3 : 1.6)).attr('stroke-opacity', (d, i) => (i === 0 ? 1 : 0.7));
    gg.append('circle').attr('cx', x0).attr('cy', (d) => y(d.a)).attr('r', 4).attr('fill', SA.C.cream);
    gg.append('circle').attr('cx', x1).attr('cy', (d) => y(d.b)).attr('r', 4.5).attr('fill', (d, i) => (i === 0 ? SA.C.amber : SA.C.sky));
    // label kanan tanpa tumpang tindih
    const pos = rows.map((d) => ({ d, y: y(d.b) })).sort((a, b) => a.y - b.y);
    for (let i = 1; i < pos.length; i++) if (pos[i].y - pos[i - 1].y < 14) pos[i].y = pos[i - 1].y + 14;
    svg.append('g').selectAll('text').data(pos).join('text').attr('x', x1 + 10).attr('y', (p) => p.y + 4).style('fill', SA.C.fg).text((p) => SA.pendek(p.d.n, Math.round(lw / 6.4)));
    SA.dekat(svg, el, rows, () => x1, (d) => y(d.b), (d) => ({ t: d.n, l: [['Rerata skor sebelum', SA.f.n2(d.a)], ['Rerata skor sesudah', SA.f.n2(d.b)], ['Kenaikan', '+' + SA.f.n2(d.b - d.a)]] }), 40);
  });
  // Dua kolom sebelum vs sesudah ChatGPT
  SA.duaKolom = function (el, rows, n) {
    el.replaceChildren();
    const ambil = (awal) => rows.filter((r) => String(r.periode).startsWith(awal)).sort((a, b) => Number(a.peringkat_dalam_periode) - Number(b.peringkat_dalam_periode)).slice(0, n);
    const pra = ambil('Pra'), pasca = ambil('Pasca');
    const kolom = (judul, list, lain) => {
      const d = SA.mk('div'); d.append(SA.mk('p', 'sa-sub', judul));
      const ol = SA.mk('ol', 'sa-rank');
      const ids = new Set(lain.map((r) => r.id));
      list.forEach((r) => {
        const li = SA.mk('li', ids.has(r.id) ? 'both' : '');
        li.append(SA.mk('span', 'i', SA.f.n0(Number(r.peringkat_dalam_periode))), SA.mk('span', 'nm', SA.pendek(r.nama, 60)), SA.mk('span', 'sk', SA.f.n2(Number(r.rerata_skor))));
        ol.append(li);
      });
      d.append(ol); return d;
    };
    el.append(kolom('Sebelum ChatGPT · 2016–2022', pra, pasca), kolom('Sesudah ChatGPT · 2023–2026', pasca, pra));
  };
  dash.draw('paperPraPasca', (el) => {
    const g = SA.ambil(el, ['paper_prapasca']); if (!g) return;
    SA.duaKolom(el, g[0], 5);
  });
})();
