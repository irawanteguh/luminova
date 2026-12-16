# Anggaran performa dan rancangan benchmark

## Baseline Phase 01 · 15 Desember 2026

Tiga konteks Chrome headless 159.0.8154.59 baru di macOS 27.0.1 Apple M1 8 GiB, ANGLE Metal, 1440 × 950, DPR 1, kualitas Sedang. Vite development melalui loopback, DB jaringan development, tanpa throttling. Ukuran build diambil secara terpisah dari dist. Reproduksi dengan `npm run build` lalu `npm run benchmark` saat server aktif. JSON dan screenshot tersimpan lokal di `.local/phase01/`.

| Metrik | Uji 1 | Uji 2 | Uji 3 | Median |
|---|---:|---:|---:|---:|
| UI diagnostik, ms | 535 | 398 | 395 | 398 |
| Health HTTP via proxy, ms | 98 | 38 | 135 | 98 |
| Membuka koneksi DB, ms | 278,07 | 266,79 | 259,86 | 266,79 |
| SELECT, ms | 55,82 | 63,76 | 56,08 | 56,08 |
| Fetch dan parse GLB, ms | 20 | 8 | 10 | 10 |
| FPS loop, jendela 5 detik | 60 | 60 | 60 | 60 |

UI diukur dari navigation start hingga frame pertama setelah tombol terpasang. Health memakai Resource Timing untuk respons sukses. Angka kartu UI termasuk penjadwalan JavaScript dan parsing JSON sehingga bisa berbeda. FPS menghitung pembaruan loop aktif setelah warm-up 1,5 detik. GLB 42.160 byte di development. JS produksi 259.728 byte, CSS 7.145 byte, dua WOFF2 68.860 byte. Total dist termasuk HTML dan ikon 336.427 byte. Simulasi gzip Node per berkas teks dengan WOFF2 asli sekitar 154 kB. Build produksi hanya shell tanpa halaman uji 3D.

Nol error console selama tiga pengukuran. Peringatan deprecation THREE.Clock sekali per konteks dari R3F. Sepuluh siklus pelepasan di Playwright mengembalikan jumlah canvas ke nol dan mencatat disposal. Belum ada profiling heap atau VRAM jangka panjang. **Hasil ini tidak membuktikan target produksi**, kinerja dunia, jaringan N1 atau perangkat fisik mobile. Semua angka pada bagian berikut merupakan target awal.

## Metrik dan batas usulan

| Metrik | Target | Cara baca |
|---|---|---|
| UI siap dari navigasi dingin | p75 <3 detik pada profil N1 | Dari navigation start sampai judul, CTA dan event handler dapat digunakan, tanpa menunggu GLB. Catat LCP terpisah |
| Rendering desktop | 60 FPS pada layar 60 Hz, budget 16,7 ms/frame | Laporkan FPS efektif dan distribusi frame time p50/p95/p99 per scene. Catat frame terlewat |
| Mobile dan tablet didukung | Minimal 30 FPS, budget 33,3 ms/frame | Periksa setiap jendela gameplay aktif 5 detik termasuk efek hadiah. Laporkan minimum dan durasi stutter |
| Interaksi UI | p95 dari input ke perubahan visual lokal ≤100 ms | Pisahkan acknowledgement lokal, round trip API dan hasil final |
| Transfer UI pertama | Total ≤700 KiB terkompresi, termasuk JS ≤250 KiB, CSS ≤50 KiB, font ≤100 KiB dan poster | Cold cache, hitung seluruh permintaan sampai UI siap. Library 3D dan dunia dimuat terpisah |
| Stage MVP | ≤4 MiB transfer tambahan untuk aset wajib, GLB avatar LOD mobile ≤1 MiB | Jumlah payload, decoder, audio inti dan tekstur. Catat cache bersama tanpa menghitung ganda |
| Scene mobile / desktop | ≤80 / 150 draw calls, ≤100k / 250k segitiga terlihat, estimasi tekstur resident ≤96 / 192 MiB | Sertakan shadow pass, mipmap, avatar dan target render terpisah. Periksa puncak transisi |
| Siklus hidup | Jumlah resource stabil sesudah pemanasan dan 10 kali keluar-masuk stage | Bandingkan heap setelah stabil, texture, geometry, audio buffer, listener dan context. Selidiki tren naik |

**N1** simulasi 10 Mbit/s turun, 2 Mbit/s naik, RTT 100 ms, tanpa packet loss, cache, storage dan service worker awal bersih. **N2** simulasi 1,6 Mbit/s turun, 0,75 Mbit/s naik, RTT 300 ms untuk menguji fallback dan retry, tanpa klaim target 3 detik. Ulangi kondisi hangat dan offline setelah shell tersedia. Catat metode throttling dan ulangi pada jaringan perangkat nyata.

## Protokol

1. Tentukan daftar perangkat fisik yang disetujui, catat model, OS, browser, viewport, DPR, refresh rate, daya, thermal, hash build dan manifest. Gunakan build produksi lokal atau staging berizin dan data sintetis.
2. Lakukan sedikitnya 20 navigasi cold per kombinasi prioritas dan pisahkan hasil warm. Hitung persentil dengan metode nearest-rank. Rekam waterfall, long tasks dan saat CTA siap. Uji klik sungguhan untuk membuktikan marker.
3. Warm-up shader, rekam juga biaya frame pertama. Jalankan lintasan kamera dan seed sama selama 60 detik per scene, tiga kali. Ambil timestamp frame dan penghitung renderer. Ulangi mobile 15 menit untuk memeriksa panas. Jangan mencampur tab tersembunyi atau layar diam on-demand dengan gameplay aktif.
4. Simulasikan jaringan putus, perubahan orientasi, hilangnya context dan 10 siklus portal. Catat puncak dan keadaan setelah stabil. Trace sintetis tidak menggantikan pembuktian fisik. Laporkan tiap kelas perangkat secara terpisah, termasuk yang gagal.

## Kebijakan adaptif

Mulai konservatif di mobile. Usulan low DPR 1, medium ≤1,5, high ≤2. Jika p95 frame time melewati budget selama dua jendela 5 detik, turunkan satu tingkat. Naikkan hanya setelah 20 detik stabil dengan ruang 20%, di batas scene agar tidak berosilasi. Prioritas penghematan adalah post-processing, blur, partikel, shadow, resolusi, LOD lingkungan dan frekuensi animasi jauh. Bekukan offscreen, gunakan instancing, tekstur terkompresi teruji, lazy load per dunia dan cache LRU. Jangan mengubah isi soal, kontrol atau bukti.

Jika target gagal, rekam penyebab dan perbaikan atau revisi dukungan dengan persetujuan PO. Jangan mengklaim angka dicapai dari spesifikasi. [Renderer](../engine/RENDERING_ENGINE.md) mengatur disposal dan pemulihan.

## Pengukuran Phase 02 · 16 Desember 2026

Jalankan `npm run build` lalu `npm run benchmark:studio` saat server aktif. [Runner](../../frontend/tests/studio-benchmark.mjs) membuka tiga konteks baru per ukuran di Chrome headless 159.0.8154.59 pada Mac lokal, DPR 1, Vite development di loopback, tanpa throttling. Kualitas Otomatis memilih Tinggi. Laporan mesin di `.local/phase02/benchmark.json` diabaikan Git.

| Viewport | Run | UI, ms | Klik p95, ms | rAF/s | Frame p50 / p95 / p99, ms | Interval >33,34 ms |
|---|---:|---:|---:|---:|---|---:|
| 1440 × 900 | 1 | 909 | 63,2 | 60 | 16,7 / 16,7 / 16,8 | 0 |
| 1440 × 900 | 2 | 848 | 64,7 | 60 | 16,7 / 16,7 / 16,8 | 0 |
| 1440 × 900 | 3 | 895 | 63,6 | 60 | 16,7 / 16,8 / 16,8 | 0 |
| 390 × 844 | 1 | 864 | 47,1 | 60 | 16,7 / 16,7 / 16,8 | 0 |
| 390 × 844 | 2 | 916 | 64,0 | 60 | 16,7 / 16,8 / 16,8 | 0 |
| 390 × 844 | 3 | 882 | 75,7 | 60 | 16,7 / 16,8 / 16,8 | 0 |

UI dihitung dari navigation start ke frame setelah palet tersedia, font siap dan gambar selesai didekode. Median 895 dan 882 ms. Klik mengukur event sampai callback frame kedua untuk 20 perpindahan kategori per run, nearest-rank. Ini proksi respons lokal. Setiap rekaman ledakan hadiah memakai pemanasan 1,5 detik lalu ≥5 detik, 301 interval per run, 229–230 perubahan transform objek utama termasuk jeda antarulangan. Nol galat console. rAF mengukur penjadwalan callback, tidak memastikan setiap frame benar-benar ditampilkan GPU.

Poster DEV WebP 185.470 byte. Build produksi terpisah tidak membawa poster atau lab. Estimasi gzip per berkas dengan WOFF2 asli 156.723 byte total, JS 82.184, CSS 4.660, font 68.860. Distribusi produksi hanya shell. Belum ada uji jaringan N1, 20 cold start, thermal, heap atau VRAM jangka panjang. Viewport 390 berasal dari browser desktop. Target perangkat dan dunia produksi tetap memerlukan pengukuran lain.
