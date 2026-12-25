# Netflix Global Top 10

> Dashboard jam tayang film dan acara TV terpopuler sedunia dari data resmi Netflix Tudum Top 10, 2021 sampai 2026.

Proyek Akhir CAK4XBB3 Visualisasi Data, Fakultas Informatika, Telkom University.
Kelompok 4 orang, bobot 25 persen nilai akhir, presentasi 10 menit.

## Demo

- Dashboard live: https://netflix-dashboard-bintang.vercel.app
- Domain sendiri: https://netflix.bintangyudhis.my.id
- Repository: https://github.com/bintangyudhis/netflix-dashboard

![Screenshot dashboard Netflix](docs/screenshot-dashboard.png)

![Screenshot dashboard Netflix di HP](docs/screenshot-hp.png)

## Deskripsi

Dashboard satu halaman bertema Netflix yang menjawab empat pertanyaan dari data Top 10 mingguan Netflix selama lima tahun.

1. Kategori apa yang paling banyak ditonton.
2. Seberapa besar porsi judul Non-Inggris.
3. Judul apa yang paling lama bertahan di Top 10.
4. Negara mana yang selera tontonannya paling beragam.

Angka utamanya: 200,5 miliar jam tayang Top 10, rata-rata 701 juta jam per minggu, 3.648 judul unik, 94 negara. Serial menyumbang 70,3 persen jam tayang, judul Non-Inggris menyumbang 38 persen. Stranger Things tertinggi dengan 5,84 miliar jam selama 101 minggu, KPop Demon Hunters tertinggi menurut views dengan 692,5 juta views selama 69 minggu.

## Isi Dashboard

- KPI: total jam tayang, porsi Non-Inggris, rata-rata per minggu, judul unik, lengkap dengan poster 8 judul teratas
- Chart 1: Line chart tren jam tayang global per kuartal, empat kategori
- Chart 2: Doughnut chart bauran kategori, TV Inggris 41,8 persen, TV Non-Inggris 28,5 persen, Film Inggris 20,3 persen, Film Non-Inggris 9,4 persen
- Chart 3: Bar chart Top 12 judul, bisa diganti Jam Tayang atau Views
- Chart 4: Scatter plot minggu di Top 10 melawan jam tayang, bisa diganti durasi melawan views, titik kuning Serial TV dan titik merah Film
- Peta globe 3D 94 negara, pilar kuning rekor TV dan pilar merah rekor Film, metrik Judul Unik atau Rekor Minggu
- Tabel peringkat 20 judul teratas, bisa dicari
- Bagian dataset dan sumber data, anggota kelompok, footer

## Fitur Interaktif

- Filter Format (Semua, Film, TV) dan Bahasa (Semua, Inggris, Non-Inggris) mengubah semua chart dan tabel sekaligus, plus tombol Reset
- Tooltip hover di semua chart dan di globe
- Toggle metrik bar chart, scatter plot, dan globe
- Globe bisa diseret, diklik pada area negara atau pilarnya untuk memilih negara, berhenti berputar saat diklik atau ditahan, zoom in dan out, tombol jeda putar
- Pencarian judul pada tabel peringkat
- Chip negara cepat: Indonesia, Korea Selatan, Jepang, Amerika Serikat, Inggris Raya, India, Brasil

## Animasi

- Entrance Chart.js saat chart muncul
- Count-up angka KPI dari 0 ke nilai akhir
- Fade-in dan reveal elemen saat scroll
- Tilt 3D kartu dan poster mengikuti kursor
- Rotasi globe otomatis yang berhenti saat tab disembunyikan atau elemen keluar layar, agar ringan

## Sumber Data

- Nama dataset: Netflix Global Top 10 mingguan dan Top 10 per negara
- URL sumber: https://www.netflix.com/tudum/top10
- Berkas mentah global: https://www.netflix.com/tudum/top10/data/all-weeks-global.tsv
- Berkas mentah per negara: https://www.netflix.com/tudum/top10/data/all-weeks-countries.tsv
- Berkas mentah bebas diunduh tanpa login dan diperbarui Netflix tiap minggu

### Penjelasan Dataset Global

- Isi: 11.440 baris, 286 minggu, 4 Juli 2021 sampai 20 Desember 2026
- Empat kategori: Films English, Films Non-English, TV English, TV Non-English
- Tiap minggu ada peringkat 1 sampai 10 untuk tiap kategori, jadi 40 baris per minggu
- Variabel: week, category, weekly_rank, show_title, season_title, weekly_hours_viewed, runtime, weekly_views, cumulative_weeks_in_top_10
- Dari data ini dihitung total jam tayang, tren per kuartal, bauran kategori, judul teratas per judul dan per musim, serta scatter daya tahan

### Penjelasan Dataset Per Negara

- Isi: Top 10 mingguan untuk 94 negara, kategori Film dan TV
- Variabel: country_name, country_iso2, week, category, weekly_rank, show_title, season_title, cumulative_weeks_in_top_10
- Dari data ini dihitung judul unik per negara, yaitu jumlah kombinasi judul dan musim yang pernah masuk Top 10, serta rekor bertahan, yaitu minggu kumulatif terlama satu judul di negara itu
- Contoh Indonesia: 1.933 judul unik, rekor 26 minggu oleh Alchemy of Souls: Part 1

### Catatan Data

- Jam tayang adalah jam yang dihabiskan penonton dalam minggu tersebut
- Total views baru dicatat Netflix sejak 2023, jadi views judul lama terlihat kecil bukan karena sepi
- Angka pada dashboard adalah akumulasi selama judul berada di Top 10, bukan total sepanjang masa di luar Top 10
- Data olahan ada di data.js dan data/dataset.csv, berkas mentah global ada di data/all-weeks-global.tsv

## Output Pengumpulan

Sesuai brief Proyek Akhir, yang dikumpulkan kelompok ini:

1. Link URL dashboard publik: https://netflix-dashboard-bintang.vercel.app
2. Repository GitHub publik berisi seluruh source code: https://github.com/bintangyudhis/netflix-dashboard
3. README.md ini, sesuai template Bagian 5 brief
4. Laporan singkat 4 halaman PDF, struktur Pendahuluan, Dataset, Visualisasi, Interaktif dan Animasi, Deployment, Kesimpulan, plus lembar deklarasi penggunaan AI
5. Slide presentasi 8 halaman PDF
6. Screenshot prompt AI terpisah bernama Screenshot_AI_2311102052, sesuai ketentuan deklarasi AI di brief

## Cara Jalankan di Lokal

Buka index.html langsung di browser, atau pakai Live Server di VS Code. Tidak perlu install apa pun, Chart.js diambil dari CDN.

## Teknologi

- HTML + CSS + JavaScript
- Chart.js 4.4.7 dari CDN
- Globe 3D canvas buatan sendiri, tanpa library 3D berat
- Vercel (deployment), GitHub (source code)

## Struktur Folder

```
netflix-dashboard/
├── index.html
├── style.css
├── app.js
├── data.js
├── README.md
├── assets/posters/
├── data/
│   ├── all-weeks-global.tsv
│   └── dataset.csv
└── docs/
    ├── screenshot-dashboard.png
    └── screenshot-hp.png
```

## Anggota

- Wildan Daffa' Hakim Putra Antara (2311102055)
- Alfin Ilham Berlianto (2311102047)
- Bintang Yudhistira (2311102052)
- Ahmad Titana Pramudya (2311102042)
