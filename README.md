<div align="center">

# Paper Artificial Intelligence Paling Berpengaruh Lintas Bidang Akademik

### Analisis Jaringan Sitasi Bipartit dan Temporal pada 100 Jurnal AI Berindeks Scopus (2016–2026)

**Ikhsan Tri Yogatama · Irfan Adi Nugroho · Ichlasul Amal Al Ulil Haq**

Program Studi Sains Data, Fakultas Teknologi Informasi dan Sains Data<br>
Universitas Sebelas Maret, Surakarta

![Python](https://img.shields.io/badge/Python-3-3776AB?logo=python&logoColor=white)
![Data](https://img.shields.io/badge/Data-OpenAlex-1f6feb)
![Jurnal](https://img.shields.io/badge/Jurnal-SCImago%202025-f2a600)
![Jaringan](https://img.shields.io/badge/Jaringan-Gephi-6a4ce2)
[![Dashboard](https://img.shields.io/badge/Dashboard-Streamlit-FF4B4B?logo=streamlit&logoColor=white)](https://dashboard-medsos-paper.streamlit.app/)

[**Baca paper (PDF)**](paper/paper-ai-lintas-bidang.pdf) · [Notebook analisis](notebook/notebook-analisis.ipynb) · [Notebook scraping](notebook/notebook-scrapping.ipynb) · [**Buka dashboard**](https://dashboard-medsos-paper.streamlit.app/)

<img src="gambar/jaringan-komunitas-subbidang.png" alt="Jaringan 257 subbidang pengutip paper AI, diwarnai menurut kelompok" width="90%">

<sub>257 subbidang pengutip paper AI. Dua subbidang terhubung bila mengutip paper AI yang sama; warna menunjukkan tiga kelompok yang terbentuk.</sub>

</div>

---

## Kenapa penelitian ini?

Dua paper dengan jumlah sitasi yang sama bisa punya pengaruh yang sangat berbeda. Paper pertama hanya dikutip peneliti komputer, sedangkan paper kedua dikutip peneliti kedokteran, ekonomi, dan pendidikan sekaligus. Jumlah sitasi tidak bisa membedakan keduanya.

Penelitian ini mengukur pengaruh paper AI dari **siapa yang mengutipnya**, bukan hanya **berapa banyak** yang mengutip. Seluruh data diambil dari OpenAlex, sumber data ilmiah yang terbuka, sehingga setiap langkahnya dapat diulang oleh siapa pun.

## Data dalam angka

<div align="center">

| **100** | **236.045** | **5,58 juta** | **257** |
|:---:|:---:|:---:|:---:|
| jurnal AI berindeks Scopus<br><sub>51 Q1 · 49 Q2</sub> | paper AI<br><sub>terbit 2016–2026</sub> | relasi sitasi bersih<br><sub>dari 6,57 juta relasi mentah</sub> | subbidang pengutip<br><sub>dalam 26 bidang ilmu</sub> |

</div>

## Lima pertanyaan, lima jawaban

| | Pertanyaan | Jawaban singkat |
|---|---|---|
| **RQ1** | Paper AI mana yang paling berpengaruh bagi bidang lain? | *A Comprehensive Survey on Graph Neural Networks*. Faster R-CNN, paper dengan sitasi terbanyak (66.505), hanya peringkat 74 karena pengutipnya terpusat di computer vision. 7 dari 10 paper teratas adalah survei, tinjauan, atau opini. |
| **RQ2** | Bidang mana yang paling banyak memakai paper AI? | Computer Science (47,2%) dan Engineering (26,3%). Setelah ukuran bidang diperhitungkan, Decision Sciences paling intens: 151,7 dari setiap 1.000 karyanya mengutip paper AI. |
| **RQ3** | Kelompok bidang apa yang terbentuk, dan apakah berubah setelah ChatGPT? | Tiga kelompok dengan batas yang kabur (modularity 0,15–0,20). Setelah ChatGPT, 52 subbidang pindah kelompok (NMI 0,426), termasuk Artificial Intelligence yang bergabung ke inti teknis. |
| **RQ4** | Penulis AI mana yang paling berpengaruh bagi bidang lain? | Witold Pedrycz menurut total skor, Petar Radanliev menurut rata-rata per paper. 47 dari 100 penulis teratas berafiliasi di Tiongkok. |
| **RQ5** | Bisakah paper berpengaruh lintas bidang ditebak sejak dini? | Bisa. Dengan data dua tahun pertama, LightGBM mencapai PR-AUC 0,676, dan 97,5% dari 100 tebakan teratasnya benar. Petunjuk terkuatnya adalah keragaman pengutip sejak awal. |

## Cara mengukur pengaruh

Setiap paper diberi satu skor yang menggabungkan popularitas dan keragaman pengutip:

$$S = \log(1 + C_{\text{norm}}) \times RS$$

- $C_{\text{norm}}$ (popularitas): sitasi dibagi rata-rata sitasi paper yang terbit di tahun yang sama, agar paper lama tidak otomatis unggul.
- $RS$ (keragaman, indeks Rao–Stirling): tinggi bila pengutipnya banyak, merata, dan berasal dari bidang yang saling berjauhan.

Karena keduanya dikalikan, paper yang sangat populer tetapi hanya dipakai satu bidang tidak akan mendapat skor tinggi.

## Temuan dalam gambar

**RQ1: sepuluh paper paling berpengaruh lintas bidang**

<img src="gambar/rq1-top10-paper.png" alt="Top 10 paper AI paling berpengaruh lintas bidang" width="100%">

**RQ2: bidang besar belum tentu paling intens memakai AI**

<img src="gambar/rq2-engagement-rate.png" alt="Engagement rate per bidang" width="100%">

**RQ5: topik AI yang diramalkan paling naik di bidang non-teknis sampai 2027**

<img src="gambar/rq5-topik-ai-naik.png" alt="Topik AI yang diramalkan naik" width="85%">

<details>
<summary><b>Ringkasan visual seluruh temuan</b> (klik untuk membuka)</summary>
<br>
<img src="gambar/ringkasan-temuan.png" alt="Ringkasan visual temuan utama" width="100%">
</details>

## Alur kerja

```
 SCImago 2025            OpenAlex               notebook-scrapping       notebook-analisis
 100 jurnal AI  ──ISSN──► paper & pengutip ────► 6,57 juta relasi ──────► 5,58 juta relasi bersih
                                                                                 │
                                                        ┌────────────────────────┴───────────┐
                                                        ▼                                    ▼
                                              tabel, grafik, Gephi                 dashboard Streamlit
```

1. **Pengumpulan data.** SCImago 2025 menentukan jurnal AI yang terindeks Scopus. OpenAlex menyediakan paper, penulis, dan semua karya yang mengutipnya. Keduanya dihubungkan lewat ISSN.
2. **Analisis.** Data dibersihkan, misalnya dengan membuang self-citation, lalu disusun menjadi jaringan bipartit antara subbidang pengutip dan paper AI.
3. **Penyajian.** Hasilnya disajikan sebagai tabel, grafik, file jaringan untuk Gephi, dan dashboard interaktif.

Hasil utama tetap sama ketika aturan pengolahan diubah. Saat self-citation dimasukkan kembali, 20 dari 20 paper teratas tidak berubah. Saat 11 jurnal non-AI dibuang, 100 dari 100 paper teratas juga tidak berubah.

## Isi repositori

```
├── paper/
│   ├── paper-ai-lintas-bidang.pdf      naskah lengkap (PDF)
│   └── paper-ai-lintas-bidang.docx     naskah lengkap (Word)
├── notebook/
│   ├── notebook-scrapping.ipynb        pengumpulan data dari SCImago dan OpenAlex
│   └── notebook-analisis.ipynb         analisis RQ1–RQ5, lengkap dengan semua output
├── gambar/                             grafik yang dipakai di README ini
├── app.py                              aplikasi dashboard Streamlit
├── web/                                halaman dashboard (HTML, CSS, grafik d3)
├── data/                               43 file CSV hasil analisis untuk dashboard
└── requirements.txt
```

## Menjalankan

### Notebook scraping

Dijalankan di Kaggle secara bertahap selama beberapa hari karena jatah API harian OpenAlex terbatas. API key asli sudah dihapus dari kode. Isi daftar `API_KEYS` di sel pengaturan dengan key milik sendiri, menggantikan `ISI_API_KEY_OPENALEX_1` dan seterusnya.

### Notebook analisis

Membaca enam tabel hasil scraping dan selesai dalam sekitar 10 menit. Semua output sudah tersimpan di dalam notebook, jadi hasilnya bisa dilihat tanpa menjalankannya ulang.

### Dashboard

Dashboard bisa langsung dibuka di **[dashboard-medsos-paper.streamlit.app](https://dashboard-medsos-paper.streamlit.app/)**.

Untuk menjalankannya di laptop:

```
pip install -r requirements.txt
streamlit run app.py
```

Dashboard akan terbuka di `http://localhost:8501`.

## Catatan data

- Data OpenAlex diunduh sampai 5 November 2026, sehingga data tahun 2026 belum mencakup satu tahun penuh.
- Bidang pengutip mengikuti label *primary topic* OpenAlex.
- Perbandingan sebelum dan sesudah ChatGPT bersifat deskriptif, bukan hubungan sebab-akibat.
- Data mentah (lebih dari 3 GB) tidak disertakan di repositori ini.
