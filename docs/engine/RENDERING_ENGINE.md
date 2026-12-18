# Luminova Engine · WebGL2

Satu canvas R3F untuk panggung yang aktif, dengan shell, HUD, fokus dan kontrol gameplay setara di DOM. React menangani komposisi scene dan perubahan diskret. Loop 3D mengelola transform per frame tanpa memicu render React setiap tick. Gunakan [anggaran perangkat](../standards/PERFORMANCE_BUDGET.md) sebagai batas awal.

## Siklus scene

| Tahap | Kontrak |
|---|---|
| Probe | Periksa WebGL2, fitur tekstur, preferensi dan ruang viewport. Jangan membuat profil perangkat persisten |
| Plan | Ambil manifest versi rilis, pilih LOD, estimasi memori, tetapkan fallback dan daftar aset wajib |
| Load | Unduh UI dan poster lebih dulu, lalu GLB, decoder dan audio sesuai dunia. Batalkan fetch lama, batasi concurrency, gunakan hash dan cache publik |
| Prepare | Validasi manifest, warm-up material penting, siapkan kamera, anchor dan pasangan kontrol DOM |
| Enter | Aktifkan scene hanya ketika tujuan dan interaksi siap. Pertahankan poster saat menunggu |
| Run | Per frame perbarui clock, animasi, transform, kamera lalu render. Raycast sebatas objek interaktif. Gunakan instancing untuk benda identik dan culling untuk latar |
| Suspend | Saat tab tersembunyi, dialog jeda atau scene tertutup penuh, hentikan render kontinu, input, audio dan hitung waktu aktif. Gunakan render on demand untuk layar diam |
| Exit | Putus listener, timer dan timeline, lepas mixer, render target, material, geometri dan tekstur yang tidak lagi direferensikan. Singkirkan cache LRU sesuai budget |

Sumber daya bersama dimiliki registry dengan hitungan referensi dan kunci versi. Instance avatar memiliki skeleton dan mixer sendiri. Jangan dispose aset yang masih dirujuk scene lain. Transisi tidak boleh menahan dua dunia penuh melebihi batas memori. Lepas dunia lama setelah poster tujuan tampil.

## Degradasi dan pemulihan

- Tanpa WebGL2, tawarkan poster dan alur DOM untuk peta, profil dan matching. Untuk template tanpa padanan, jelaskan keterbatasan dan tawarkan kegiatan yang tersedia. Jangan mengurangi capaian karena pilihan perangkat.
- Bila terjadi `webglcontextlost`, izinkan pemulihan lewat event yang sesuai, hentikan loop dan tampilkan status di DOM. Simpan ID sesi, challenge dan niat yang belum diakui hanya di memori. Pada restore, bangun ulang resource GPU dari manifest dan ambil snapshot server sebelum mengaktifkan input.
- Bila pemulihan gagal, tawarkan mode sederhana atau muat ulang. Timeout submit direkonsiliasi lewat [API](../architecture/API_SPECIFICATION.md). Jangan mengirim attempt kedua saat canvas dipulihkan.
- Turunkan DPR, bayangan dan efek lebih dulu. Pertahankan siluet, label dan nilai warna tugas. WebGPU hanya jalur eksperimen terpisah setelah uji kesetaraan material, input, pemulihan dan biaya.

Uji perpindahan antar-dunia berulang, tab latar, resize, rotasi, penggantian profil saat loading dan kehilangan context saat submit. Pastikan satu loop aktif dan tidak ada pertumbuhan geometri, tekstur atau listener tanpa batas.

## Panggung karakter DEV

LumiScene menggunakan satu StageCanvas dan Director. Kamera mencakup seluruh tubuh, wajah, rambut, mata, badan, punggung, busana, sepatu, potret, duo dan pulau. Panning sinematik berhenti ketika dijeda. Gerakan manual dan pilihan DOM tetap tersedia setelah lewati. The First Spark memasang Lumi ke node pulau bergerak. Collider Rapier memakai posisi batu pada jalur yang sama dengan mesh. Ray vertikal mengukur tinggi penopang, sementara lompatan berasal dari klip. Ini uji jalur terbatas, tanpa navigasi bebas. [Metrik karakter](../standards/PERFORMANCE_BUDGET.md).

## Siklus panggung publik

[Theatre](../../frontend/src/features/landing/Theatre.tsx) menghitung tinggi bagian yang terlihat melalui scroll pasif, resize dan ResizeObserver. Pemilik frame di [Scene](../../frontend/src/features/landing/Scene.tsx) menggambar sesuai permintaan saat tidak aktif, memanaskan shader secara asinkron dan menangani kehilangan konteks. Batas tunggu pemuatan pertama 18 detik. Gagal inisialisasi, shader atau aset memicu gambar cadangan dan opsi mencoba lagi. Profil otomatis melihat kemampuan, jenis penunjuk, DPR dan sampel Meter. Panggung lain tidak menerima pemotongan detail beranda.
