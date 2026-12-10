# Dashboard Streamlit

Paper Artificial Intelligence Paling Berpengaruh Lintas Bidang Akademik: Analisis Jaringan Sitasi Bipartit dan Temporal pada 100 Jurnal AI Berindeks Scopus (2016–2026)

Isi dan tampilannya sama dengan versi web. Streamlit hanya membungkus halaman yang sama.

## Isi folder

| Folder/file | Isi |
|---|---|
| `app.py` | Aplikasi Streamlit |
| `web/` | Halaman dashboard: HTML, CSS, kode grafik, dan pustaka d3 |
| `data/` | 43 file CSV hasil analisis yang dibaca dashboard |
| `requirements.txt` | Paket yang perlu dipasang |
| `.streamlit/config.toml` | Warna tema |

## Menjalankan di laptop

```
cd C:\Users\USER\Documents\Medsos\dashboard_streamlit
pip install -r requirements.txt
streamlit run app.py
```

Browser akan terbuka otomatis di `http://localhost:8501`.

## Online lewat Streamlit Community Cloud (gratis)

1. Unggah seluruh isi folder ini ke repositori GitHub.
2. Buka share.streamlit.io, masuk dengan akun GitHub, lalu pilih **Create app**.
3. Pilih repositori tersebut dan isi file utama dengan `app.py`, lalu tekan **Deploy**.

## Mengganti data

Ganti file CSV di folder `data/` dengan nama yang sama. Grafik dan angka akan mengikuti data baru.
