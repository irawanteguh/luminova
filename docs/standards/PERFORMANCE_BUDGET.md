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

## Lumi · 18 Desember 2026

Pengukuran lokal `npm run benchmark:lumi` memakai Apple M1 8 inti, RAM 8 GiB, macOS 27.0.1, Chrome headless 159.0.8154.59, viewport 1440 × 900 dan DPR perangkat 1. Pemanasan 1,8 detik lalu sekitar 6 detik per kondisi. Otomatis memilih Tinggi. FPS dihitung dari interval yang dikumpulkan Meter pada jendela satu detik. P50/P95/P99 dan biaya pembaruan merupakan median statistik per jendela, bukan persentil global. Terdapat pembulatan dan jeda antarjendela. Tabel berlaku untuk studio lokal.

| Mode | FPS sampel | P50 / P95 / P99 (ms) | Pembaruan CPU (ms) | Draw calls | Segitiga render | Tekstur / geometri |
|---|---:|---|---:|---:|---:|---|
| Otomatis | 60,72 | 16,7 / 17,6 / 18,2 | 0,235 | 65 | 54.526 | 17 / 34 |
| Rendah · DPR 0,86 | 60,85 | 16,7 / 17,4 / 17,8 | 0,203 | 34 | 11.648 | 15 / 34 |
| Sedang | 60,76 | 16,7 / 17,6 / 18,0 | 0,151 | 65 | 35.000 | 17 / 34 |
| Tinggi | 60,98 | 16,7 / 17,4 / 17,9 | 0,176 | 65 | 54.526 | 17 / 34 |
| Orbit + Bloom · Tinggi | 60,92 | 16,7 / 17,6 / 18,1 | 0,210 | 134 | 112.888 | 18 / 52 |

Canvas Tinggi 808 × 741. Pembaruan CPU mencakup animasi, kamera dan lingkungan sebelum render. Segitiga render memasukkan panggung dan lintasan bayangan. Tidak ada tekstur bitmap pada GLB. Tekstur sendi, morph dan bayangan tetap memakai memori GPU. Estimasi satu tekstur tulang RGBA float 12 × 12 untuk 22 sendi sebesar 2.304 byte di luar overhead. Total VRAM belum diukur langsung.

| Karakter | Rendah | Sedang | Tinggi |
|---|---:|---:|---:|
| Orbit dengan gelang · segitiga | 9.520 | 16.108 | 25.860 |
| Modul Orbit · byte | 544.412 | 781.664 | 1.131.788 |
| Bloom · segitiga | 11.274 | 18.298 | 29.180 |
| Rentang 2.736 rakitan yang diizinkan | 8.576–12.940 | 13.922–22.258 | 21.976–36.740 |

Rentang dihitung dari manifest untuk nol hingga tiga aksesori dengan konflik jubah–ransel dikecualikan. Rentang ini tidak membuktikan bebas clipping. Sebagian kombinasi melewati hipotesis 10.000 dan 20.000 segitiga. Pertahankan mata dan gestur ketika mengoptimalkan detail dekoratif.

Muat awal basis di localhost 53,1 ms, perakitan 59,6 ms termasuk inisialisasi animasi 1,5 ms. Median 12 pergantian per kategori dari klik ke frame setelah pertukaran mencapai 106,35 ms untuk rambut, 106,50 ms untuk busana dan 96,85 ms untuk kacamata. Median perakitan saja 10,75 / 12,10 / 2,60 ms. Setelah 36 pergantian, jumlah geometri dan tekstur kembali ke nilai awal. Cache nol setelah unmount. Berkas pengukuran lokal `.local/phase04/benchmark.json`. Belum ada pengujian ketahanan berjam-jam atau perangkat seluler fisik.

## Beranda Phase 05 · 18 Desember 2026

Jalankan `npm run build` lalu `npm run benchmark:landing`. [Runner](../../frontend/tests/landing-benchmark.mjs) menjalankan preview lokal terpisah dan menyimpan [data mentah lokal](../../.local/phase05/benchmark.json). Mesin Apple M1 delapan inti, 8 GiB, macOS 27.0.1, Chrome headless 159.0.8154.112, ANGLE Metal. Satu konteks baru per kondisi, tanpa ekstensi pengguna. Perubahan viewport dan input sentuh disimulasikan pada Mac yang sama. N1 dan CPU 4× dijalankan terpisah lewat Chrome DevTools. N1 membatasi unduhan 10 Mbit/s, unggahan 2 Mbit/s dan menambahkan latensi 100 ms.

### Navigasi dan beban awal

Waktu dalam milidetik sejak navigasi. TTFB diambil dari responseStart. UI menandai saat tombol utama terpasang di DOM. FCP mengukur kemunculan konten pertama. Panggung menandai frame pertama yang selesai digambar atau tersedianya gambar pengganti pada baris tanpa WebGL. PerformanceObserver memantau kemunculan elemen konten terbesar sampai interaksi pertama serta pergeseran tata letak di luar input. Kolom klik adalah durasi terlama di Event Timing untuk empat pergantian bahasa dengan ambang 16 ms. Transfer memakai transferSize HTML + sumber daya satu origin sebelum klik pertama, termasuk materi yang dipilih browser untuk dimuat lebih awal.

| Skenario | Viewport · DPR | TTFB | UI | FCP | LCP | Panggung | CLS | Klik | Transfer byte |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Desktop otomatis | 1440 × 900 · 1 | 10 | 99 | 232 | 232 | 834 | 0,0022 | 104 | 2.118.232 |
| Tablet sentuh | 768 × 1024 · 2 | 3 | 77 | 128 | 128 | 697 | 0,0055 | 64 | 1.502.178 |
| Ponsel sentuh | 390 × 844 · 3 | 2 | 78 | 132 | 132 | 1049 | 0,0037 | 80 | 1.530.856 |
| Rendah | 390 × 844 · 2 | 2 | 75 | 120 | 120 | 990 | 0,0037 | 80 | 1.497.326 |
| Sedang | 1440 × 900 · 1 | 2 | 78 | 136 | 136 | 671 | 0,0022 | 72 | 1.768.108 |
| Tinggi | 1440 × 900 · 1 | 2 | 72 | 124 | 124 | 677 | 0,0022 | 88 | 2.118.232 |
| Gerak terbatas | 1440 × 900 · 1 | 3 | 74 | 136 | 136 | 678 | 0,0000 | 80 | 2.118.232 |
| WebGL mati | 390 × 844 · 2 | 2 | 74 | 132 | 132 | 108 | 0,0000 | 80 | 529.278 |
| N1 | 390 × 844 · 2 | 102 | 533 | 584 | 584 | 2296 | 0,0037 | 80 | 1.497.326 |
| CPU 4× | 390 × 844 · 2 | 3 | 184 | 264 | 264 | 1222 | 0,0037 | 112 | 1.497.326 |

### Frame dan sumber daya

Jendela observasi 7,4 detik setelah tampil, atau 1,05 detik pada mode diam. Abaikan laporan yang berakhir sebelum 1,5 detik pertama. Setiap baris bergerak merangkum enam jendela Meter sekitar satu detik. FPS dihitung dari jumlah interval dibagi durasi gabungan. Kolom P50/P95/P99 dan waktu CPU pembaruan sebelum render memakai median bawah statistik tiap jendela. Panggilan, segitiga, geometri dan tekstur berasal dari jendela terakhir serta mencakup bayangan. Mode diam tidak memiliki FPS kontinu.

| Skenario | Profil | Buffer piksel | FPS | P50 / P95 / P99 ms | CPU ms | Panggilan | Segitiga | Geometri / tekstur |
|---|---|---|---:|---:|---:|---:|---:|---:|
| Desktop otomatis | Tinggi | 851 × 783 | 60,01 | 16,70 / 17,50 / 18,50 | 0,24 | 147 | 228.888 | 62 / 22 |
| Tablet sentuh | Rendah | 661 × 405 | 60,00 | 16,70 / 17,00 / 17,20 | 0,18 | 80 | 65.282 | 60 / 20 |
| Ponsel sentuh | Rendah | 335 × 333 | 59,98 | 16,70 / 17,50 / 17,80 | 0,27 | 80 | 65.282 | 60 / 20 |
| Rendah | Rendah | 335 × 333 | 60,02 | 16,70 / 17,20 / 17,70 | 0,21 | 80 | 65.282 | 60 / 20 |
| Sedang | Sedang | 851 × 783 | 59,98 | 16,70 / 17,30 / 17,70 | 0,31 | 147 | 162.734 | 62 / 22 |
| Tinggi | Tinggi | 851 × 783 | 60,01 | 16,60 / 17,60 / 18,00 | 0,33 | 147 | 228.888 | 62 / 22 |
| Gerak terbatas | Tinggi | 851 × 783 | — | — | — | 143 | 228.626 | 58 / 18 |
| N1 | Rendah | 335 × 333 | 60,00 | 16,60 / 17,60 / 18,10 | 0,21 | 80 | 65.282 | 60 / 20 |
| CPU 4× | Rendah | 335 × 333 | 60,00 | 16,70 / 17,40 / 17,60 | 0,48 | 80 | 65.282 | 60 / 20 |

Profil otomatis memilih Tinggi pada desktop dan Rendah pada perangkat sentuh ber-DPR tinggi. Pemilihan manual Sedang menggantikan nilai sementara Tinggi sebelum frame pertama. Tidak terjadi penurunan karena frame lambat pada sampel ini. Pada uji awal desktop, panggung memerlukan 164 panggilan dan 371.516 segitiga. Penyatuan garis balon, penyederhanaan tanaman dan ornamen serta pengurangan bayangan dekoratif menurunkan beban. Sepuluh siklus kehilangan konteks dan pemulihan mencatat 58 geometri dan 18 tekstur sebelum setiap pelepasan dalam mode diam, nol canvas terpasang dan nol referensi AssetShelf tersisa sesudahnya. Ini belum merupakan pengukuran VRAM atau heap jangka panjang.

### Berkas dan interpretasi

| Kelompok | Byte asli | Byte gzip simulasi |
|---|---:|---:|
| JS awal sesuai HTML | 546.178 | 184.794 |
| JS terpisah, termasuk audio opsional | 1.071.849 | 294.729 |
| CSS | 63.878 | 14.598 |
| Dua font WOFF2 tanpa kompresi tambahan | 68.860 | 68.860 |

Paket rig di disk 4.639.801 byte termasuk katalog 17.717 byte. Orbit memakai lima modul senilai 544.412 / 781.664 / 1.131.788 byte untuk Rendah / Sedang / Tinggi. Tambahkan 102.672 byte gerak dan 38.292 byte bentuk bintang. Lingkungan lain dibuat secara prosedural. GLB tidak membawa tekstur bitmap eksternal. Gambar utama WebP 59.830 atau 93.360 byte, gerbang 58.584, enam miniatur masing-masing 17.332–19.658 dan gambar karakter 12.426–31.538 byte. Dua potongan JS mentah melampaui peringatan 500 kB dari Vite. JS kritis terkompresi tetap di bawah 250 KiB.

Angka lokal ini tidak mewakili p75 pengguna, INP lapangan, konsistensi 20 navigasi dingin, pengujian termal 15 menit atau sesi tiga kali 60 detik. Pengukuran Lighthouse menggunakan kondisi berbeda. Lihat [laporan](../management/PHASE_05_REPORT.md) untuk variasi, risiko dan keputusan sebelum rilis.
