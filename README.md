# Netflix Global Top 10

> Dashboard jam tayang film dan acara TV terpopuler sedunia dari data resmi Netflix Tudum Top 10, 2021 sampai 2026.

## Isi Dashboard

Demo: https://netflix-dashboard-bintang.vercel.app
Domain sendiri: https://netflix.bintangyudhis.my.id

- Chart 1: Line chart tren jam tayang global per kuartal, empat kategori
- Chart 2: Doughnut chart bauran kategori, porsi jam tayang Film dan TV, Inggris dan Non-Inggris
- Chart 3: Bar chart 12 judul terpopuler sepanjang masa
- Chart 4: Scatter plot daya tahan di Top 10 melawan total jam tayang
- Tabel peringkat 20 judul teratas, bisa dicari
- Fitur interaktif: tooltip hover, filter kategori yang mengubah bar chart, scatter, dan tabel, pencarian judul
- Animasi: entrance Chart.js, count-up angka KPI, reveal saat scroll, strip judul berjalan

## Sumber Data

- Nama dataset: Netflix Global Top 10 mingguan (all-weeks-global.tsv)
- URL sumber: https://www.netflix.com/tudum/top10
- Berkas mentah: https://www.netflix.com/tudum/top10/data/all-weeks-global.tsv
- Isi: 11.440 baris, 4 Juli 2021 sampai 20 Desember 2026, empat kategori (Film Inggris, Film Non-Inggris, TV Inggris, TV Non-Inggris), peringkat 1 sampai 10 tiap minggu
- Variabel yang dipakai: week, category, weekly_rank, show_title, weekly_hours_viewed, weekly_views, cumulative_weeks_in_top_10
- Data olahan 80 judul teratas ada di data/dataset.csv dan data.js

Catatan: total views baru dicatat Netflix sejak 2023, jadi views judul lama tidak sebanding dengan judul baru. Jam tayang adalah ukuran utama dashboard ini.

## Cara Jalankan di Lokal

Buka index.html langsung di browser, atau pakai Live Server di VS Code.

## Teknologi

- HTML + CSS + JavaScript
- Chart.js 4.4.7 dari CDN
- Vercel (deployment), GitHub (source code)

## Anggota

- Wildan Daffa' Hakim Putra Antara (2311102055)
- Alfin Ilham Berlianto (2311102047)
- Bintang Yudhistira (2311102052)
- Ahmad Titana Pramudya (2311102042)
