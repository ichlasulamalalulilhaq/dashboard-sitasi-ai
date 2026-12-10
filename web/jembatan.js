// Pengganti mesin "dash" dari claude.ai agar kode grafik yang sama berjalan di Streamlit.
(function () {
  const draws = {}, calcs = {}, raw = {};
  for (const k in window.__DATA) raw[k] = d3.csvParse(window.__DATA[k]);

  function jalankan(el, n) {
    try { draws[n](el); } catch (e) { console.error('Grafik ' + n + ':', e); }
  }

  window.dash = {
    draw(n, fn) {
      if (fn) { draws[n] = fn; return; }
      document.querySelectorAll('[data-draw="' + n + '"]').forEach((el) => jalankan(el, n));
    },
    calc(n, o) { calcs[n] = o; },
    data(id) {
      if (raw[id]) return { status: 'ok', data: raw[id] };
      if (calcs[id]) {
        try { return { status: 'ok', data: calcs[id].fn(...calcs[id].inputs.map((i) => raw[i])) }; }
        catch (e) { console.error('Hitungan ' + id + ':', e); return { status: 'error' }; }
      }
      return { status: 'missing' };
    },
    setLink() {},
  };

  function gambarSemua() {
    document.querySelectorAll('[data-draw]').forEach((el) => {
      const n = el.dataset.draw;
      if (draws[n]) jalankan(el, n);
    });
    document.querySelectorAll('.dash-skeleton').forEach((el) => el.classList.remove('dash-skeleton'));
  }

  window.__mulai = function () {
    gambarSemua();
    // Gambar ulang grafik saat lebar jendela berubah, seperti di versi aslinya.
    let lebar = window.innerWidth, t = null;
    window.addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(() => {
        if (window.innerWidth === lebar) return;
        lebar = window.innerWidth;
        document.querySelectorAll('[data-draw]').forEach((el) => {
          const n = el.dataset.draw;
          if (n !== 'v' && n !== 'pilih_bidang' && draws[n]) jalankan(el, n);
        });
      }, 200);
    });
  };
})();
