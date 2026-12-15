# Paper Artificial Intelligence Paling Berpengaruh Lintas Bidang Akademik

Analisis Jaringan Sitasi Bipartit dan Temporal pada 100 Jurnal AI Berindeks Scopus (2016–2026)

Repositori ini berisi kode pengumpulan data, kode analisis, dan dashboard hasil penelitian.

## Isi repositori

| Folder/file | Isi |
|---|---|
| `notebook/notebook-scrapping.ipynb` | Pengumpulan data: memilih 100 jurnal AI dari SCImago 2025, mengunduh paper dan penulisnya dari OpenAlex, lalu menelusuri semua karya yang mengutipnya |
| `notebook/notebook-analisis.ipynb` | Analisis lengkap: pembersihan data, jaringan bipartit, RQ1–RQ5, file Gephi, dan uji ketahanan. Semua output tersimpan di dalam notebook |
| `app.py` | Aplikasi dashboard Streamlit |
| `web/` | Halaman dashboard: HTML, CSS, kode grafik, dan pustaka d3 |
| `data/` | 43 file CSV hasil analisis yang dibaca dashboard |
| `requirements.txt` | Paket untuk menjalankan dashboard |
| `.streamlit/config.toml` | Warna tema dashboard |

## Alur kerja

1. **`notebook-scrapping.ipynb`** dijalankan di Kaggle selama beberapa hari karena jatah API harian OpenAlex terbatas. Hasilnya enam tabel CSV dengan 6.566.321 relasi sitasi.
2. **`notebook-analisis.ipynb`** membaca enam tabel tersebut, membersihkannya menjadi 5.580.279 relasi, lalu menghasilkan semua tabel, gambar, dan file Gephi. Waktu jalannya sekitar 10 menit.
3. **Dashboard** menampilkan hasil analisis tersebut.

Data mentah tidak disertakan di repositori ini karena ukurannya lebih dari 3 GB.

## Menjalankan notebook scraping

Notebook ini memerlukan API key OpenAlex. Key asli sudah dihapus dari kode. Isi daftar `API_KEYS` di sel pengaturan dengan key milik sendiri, menggantikan `ISI_API_KEY_OPENALEX_1` dan seterusnya. Jangan unggah key ke repositori publik.

## Menjalankan dashboard di laptop

```
pip install -r requirements.txt
streamlit run app.py
```

Browser akan terbuka di `http://localhost:8501`.

## Dashboard online lewat Streamlit Community Cloud

1. Buka share.streamlit.io dan masuk dengan akun GitHub.
2. Pilih **Create app**, lalu pilih repositori ini.
3. Isi file utama dengan `app.py`, lalu tekan **Deploy**.

## Mengganti data dashboard

Ganti file CSV di folder `data/` dengan nama yang sama. Grafik dan angka di dashboard akan mengikuti data baru.
