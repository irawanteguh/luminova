# Luminova · Riwayat perubahan

## 18 Desember 2026 · Phase 05 · Beranda

- Membuka `/` untuk pengunjung dan menjaga diagnostik di `/diagnostics` selama development. `/masuk` menjelaskan batas fitur.
- Menambahkan pembuka yang bisa dilewati, Lumi interaktif, peta enam dunia, jejak dan perayaan ilustratif, informasi keluarga serta gerbang senja. Mendukung ID/EN, suara opsional, keyboard, sentuhan, gambar cadangan dan pengaturan gerak.
- Memisahkan aset publik dari studio, menguji integritas paket, menambah [acuan visual, bukti pemulihan dan benchmark](PHASE_05_REPORT.md).

## 18 Desember 2026 · Phase 04 · Lumi

- Menambahkan generator Blender, rig, ekspresi, animasi, tiga LOD, validator dan [sistem karakter](../engine/CHARACTER_SYSTEM.md).
- Menambahkan empat halaman DEV, studi proporsi, integrasi ke pulau, konfigurasi JSON sintetis dan tes lokal. Memperbaiki pijakan, penutupan mata, arah tongkat, bayangan kedua aktor dan ruang untuk melompat di panggung sinematik.
- Melengkapi galeri dengan 51 gambar Blender, termasuk 13 pratinjau klip yang bisa dipilih.
- [Laporan](PHASE_04_REPORT.md) memisahkan capaian teruji dari batas visual dan performa. Tidak ada migrasi, rilis atau pekerjaan Phase 05.

## Phase 03 · Fondasi 3D yang diperiksa

Playground, The First Spark, kamera, rig lampu, partikel, audio, fisika Rapier dan profil grafis tersedia dalam perubahan lokal sebelumnya. Jeda kamera sinematik diperbaiki ketika mengintegrasikan Lumi.

## 16 Desember 2026 · Phase 02 · Creative Studio

- Menambahkan [sistem desain](../design/MASTER_DESIGN_SYSTEM.md), 86 komponen bersama, preferensi gerak dan grafis, cue suara, overlay dan HUD adaptif. Menyelaraskan dua aksen dunia dengan brief.
- Menambahkan tiga rute DEV, 25 bagian, 18 demo gerak dan 10 komposisi. Poster WebP internal dan SVG orisinal, tanpa aset karakter produksi.
- Menambahkan Motion, GSAP dan axe, uji perilaku serta baseline visual terkunci. Memperbaiki kontras hover, penempatan tooltip, fokus dan kontrol responsif. [Hasil uji](PHASE_02_REPORT.md) mencatat pemulihan koneksi baca-saja dan keterbatasan perangkat. Tidak ada perubahan database atau konfigurasi global.

## 15 Desember 2026 · Phase 01 · Identitas merek dan penamaan teknis

- Nama Game Educations berubah menjadi Luminova Learning Adventure. Verifikasi setelah PO memindahkan `/opt/homebrew/var/www/game-educations/` ke `/opt/homebrew/var/www/luminova/` menggunakan repositori yang sama.
- Tambahkan satu konfigurasi publik untuk nama, tagline, ekosistem, metadata browser dan manifest PWA. Pertahankan ikon bintang sementara, palet, tipografi dan tampilan diagnostik.
- Sinkronkan nama paket, lockfile melalui npm dan Composer, cookie, prefix, konfigurasi contoh serta metadata pipeline. Tidak ada perubahan versi dependency.
- Alihkan konfigurasi lokal dari `game_educations` ke `luminova` setelah kedua database terbukti kosong. Tidak ada migration, pemindahan data atau penghapusan database.
- Tambahkan uji identitas frontend, backend dan browser. Lihat [D17–D19](DECISION_LOG.md) dan [hasil verifikasi](PROGRESS.md).

## 15 Desember 2026 · Phase 01 · Technical Foundation

- Ditambahkan monorepo lokal, SPA React/Vite TypeScript, token dan font lokal, state, routing, API client serta halaman diagnostik development.
- Ditambahkan CI4 REST v1 dengan health dan status lokal, probe MariaDB read-only, pembatasan error, fondasi sesi dan ownership. Tidak ada perubahan schema atau data.
- Ditambahkan generator Blender dan validator GLB, R3F WebGL2, kontrol animasi, reduced motion, audio, pengujian dan script operasi lokal.
- Diperbaiki respons 404, durasi klip dari frame nol dan pengukuran HTTP sukses. Lihat [bukti pengujian](PROGRESS.md) dan [baseline](../standards/PERFORMANCE_BUDGET.md).

## 15 Desember 2026 · Phase 00 · Dokumentasi awal

- Dibuat aturan agen, panduan navigasi repositori dan pengecualian Git untuk konfigurasi privat, dependency serta produk antara.
- Disusun [blueprint](../architecture/PROJECT_BLUEPRINT.md), keputusan kompatibilitas, rancangan penyimpanan dan REST, desain terpadu, engine 3D, pipeline Blender, enam dunia, kurikulum, standar kualitas dan pelindungan anak.
- Diusulkan vertical slice Kebun Lentera dan [roadmap 16 fase](ROADMAP.md) dengan persetujuan terpisah pada setiap batas fase.
- Dicatat [hasil pemeriksaan dan keterbatasan](PROGRESS.md) serta [keputusan tertunda](DECISION_LOG.md). Tidak ada rilis aplikasi, instalasi, migration, aset produksi atau deployment.

Perubahan berikutnya ditambahkan per tanggal dan fase setelah dilakukan. Rencana masa depan tetap di roadmap.
