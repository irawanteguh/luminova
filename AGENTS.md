# Luminova · Aturan kerja kontributor dan agen

**Luminova Learning Adventure** menggunakan tagline *Little Minds, Infinite Wonders.* Konsep utamanya Magical Learning Universe. Gunakan [konfigurasi merek](config/brand.json) untuk nama, aset, metadata dan ID publik. Ikuti [ekosistem Luminova](docs/architecture/PROJECT_BLUEPRINT.md). Jangan membuat logo produksi sebelum arah identitas visual disetujui.

Teguh adalah Product Owner (PO). Bangun satu petualangan edukasi web yang aman untuk anak mulai usia 3 tahun. Utamakan eksplorasi, karakter 3D orisinal, animasi bermakna, kontrol orang tua, dan privasi. Gunakan Bahasa Indonesia untuk dokumentasi dan laporan.

## Collaborative Development & Project Continuity

Luminova adalah proyek kolaboratif yang independen dari individu, akun, sesi, model AI dan alat pengembangan tertentu. Repositori beserta dokumentasinya adalah sumber kebenaran bersama. Jangan mengandalkan riwayat percakapan. Pertahankan satu sistem desain, satu mesin rendering, satu mesin animasi dan satu sistem karakter. Keputusan fundamental hanya boleh berubah dengan persetujuan Teguh.

Setiap kontributor wajib mengikuti [panduan kontribusi](CONTRIBUTING.md), [tata kelola](docs/standards/DEVELOPMENT_GOVERNANCE.md) dan [SOP kontinuitas](docs/standards/PROJECT_CONTINUITY.md). Pulihkan konteks, verifikasi kondisi, rencanakan tugas, implementasikan, uji, perbarui dokumen, periksa checkpoint dan serahkan hasil. Gunakan [templat](docs/templates/) serta [instruksi siap pakai](docs/prompts/) sesuai kebutuhan. Untuk tugas kecil cukup perbarui bagian yang terdampak.

## Sebelum mengubah apa pun

1. Setiap kontributor wajib membaca aturan ini, [HANDOVER](docs/management/HANDOVER.md), [status dan izin](docs/management/PROGRESS.md), [roadmap](docs/management/ROADMAP.md) dan [keputusan relevan](docs/management/DECISION_LOG.md) sebelum bekerja. **Berhenti di batas fase.** Perlu persetujuan eksplisit PO untuk memulai fase berikutnya. Catat izin dan ruang lingkupnya.
2. Periksa direktori, branch, status Git dan perubahan milik pengguna. Cari simbol atau berkas secara terarah. Pakai [indeks](README.md) untuk membuka hanya aturan yang relevan. Jangan menyisir vendor, node_modules, cache, log, build atau aset biner. Baca potongan log tersanitasi hanya saat diagnosis.
3. Cocokkan catatan dengan implementasi, pengujian dan perubahan pengguna. Pahami selisihnya sebelum melanjutkan dari tugas terbuka. Jangan mengulang pekerjaan yang sudah terverifikasi. Jaga perubahan semua kontributor, termasuk berkas baru dan pekerjaan yang belum masuk Git. Catat ketidaksesuaian dan buktinya. Hindari refactor di luar tugas. Minta persetujuan sebelum mengubah aturan bisnis, kurikulum, penggunaan data, arsitektur inti, melakukan operasi destruktif, push atau deployment. Jangan menganggap proposal sebagai izin eksekusi.
4. Phase 00 adalah arsip blueprint. PO menyetujui Phase 01 untuk fondasi lokal, dependency proyek, diagnostik, aset uji dan SELECT baca-saja. Jangan jalankan migration/seed domain, buat login atau aset produksi, deploy, commit atau push tanpa izin. PO mengizinkan Phase 02 untuk sistem desain, gerak global dan preview internal. Brief PO membuka Phase 03 untuk mesin 3D dan Phase 04 untuk Lumi, aset serta pratinjau DEV. PO membuka Phase 05 untuk beranda, aset publik dan pengujian lokal. Teguh membuka Phase 06 pada 19 Desember 2026 untuk akun orang tua melalui Google atau email dan kata sandi. Izin aditif terbatas pada [migrasi identitas](docs/architecture/DATABASE_SCHEMA.md) di `luminova` development setelah pemeriksaan skema, FK dan pemulihan. Migrasi sudah diterapkan. Jangan mengulangnya. Tetap gunakan `pending_guardian` dan data uji sintetis. Izin ini tidak mencakup data anak, Phase 07 atau rilis. Lihat [keputusan D31–D34](docs/management/DECISION_LOG.md).

**Izin Phase 07.** Teguh membuka pengembangan lokal dan pengujian sintetis, serta menyetujui migrasi keluarga aditif development yang sudah diterapkan. Ikuti [laporan](docs/management/PHASE_07_REPORT.md). D10 tetap mengunci data anak nyata. Phase 08 memerlukan izin terpisah.

**Izin Phase 08.** Teguh membuka editor karakter lokal dan pengujian sintetis. Akses nyata mengikuti D10 dan Phase 09 memerlukan izin tersendiri. [Laporan Phase 08](docs/management/PHASE_08_REPORT.md).

**Izin Phase 09.** Teguh membuka peta dan portal lokal dengan pengujian sintetis. D10 tetap berlaku. Katalog fase ini tidak memerlukan migrasi. Phase 10 memerlukan izin terpisah. [Laporan](docs/management/PHASE_09_REPORT.md).

**Izin Phase 10.** Teguh membuka satu permainan lokal, rubrik contoh dan pengujian sintetis. D10 dan D11 tetap berlaku. Tidak ada izin migrasi aktif maupun Phase 11. [Laporan](docs/management/PHASE_10_REPORT.md).

**Izin Phase 11.** Sesudah tinjauan MVP, Teguh menyetujui enam dunia lokal dengan data sintetis. D10 dan D11 tetap berlaku. [Laporan](docs/management/PHASE_11_REPORT.md). Tidak ada izin migrasi aktif, penggunaan data nyata atau Phase 12.

**Izin Phase 11A.** Teguh menyetujui RoboRules dan pilihan Coding City lokal dengan data sintetis. Ikuti [D40](docs/management/DECISION_LOG.md). Jangan membuka game lain, data nyata, migrasi aktif atau Phase 12–15.

**Pembaruan D41.** PO mengizinkan penyimpanan nama panggilan dan desain per akun untuk profil preview DEV serta migrasi MariaDB development 000003 dan 000004. Keduanya selesai. Jangan mengulangi. D10 tetap berlaku untuk akses keluarga nyata.

## Batas teknis

- Root `/opt/homebrew/var/www/luminova/`. Gunakan `/opt/homebrew/opt/php@8.4/bin/php` juga untuk Composer, Spark dan PHPUnit. Jangan menyentuh PHP 7.4, symlink, PATH global, konfigurasi macOS, atau proyek lain.
- Blender `/opt/homebrew/bin/blender` memakai Python internal. Klien SQL `/opt/homebrew/opt/mysql-client@8.0/bin/mysql`. Cek ulang kompatibilitas sebelum mengunci versi. Jangan memasang dua pustaka untuk fungsi yang sama.
- Ikuti [arsitektur](docs/architecture/TECHNICAL_ARCHITECTURE.md) dan [standar kode](docs/standards/CODING_STANDARDS.md). TypeScript strict, CI4 REST, modul terbatas, kontrak tervalidasi. Stage berupa data. Server memutuskan akses, hasil, progres dan hadiah. Jangan menulis aturan belajar di scene.
- Gunakan [token pusat](docs/design/MASTER_DESIGN_SYSTEM.md) dan komponen bersama termasuk pada dashboard. Dukung keyboard, sentuhan, narasi + petunjuk visual, mute, reduced motion dan keadaan gagal. Jangan menyampaikan arti hanya lewat warna.
- Satu pemilik per animasi. Sediakan interupsi, pose aman, jeda dan pelepasan sumber daya. Ikuti [aturan gerak](docs/design/MOTION_GUIDELINES.md) dan [pipeline](docs/engine/ASSET_PIPELINE.md). Pisahkan sumber Blender dari GLB runtime. Verifikasi lisensi, rig, clipping, LOD, manifest dan anggaran.
- [Database](docs/architecture/DATABASE_SCHEMA.md) `luminova` yang ada tetap milik PO. MariaDB 10.4.22, MySQLi, InnoDB, utf8mb4_general_ci, FK dan indeks. Verifikasi skema aktual sebelum perubahan. Gunakan parameter binding, migration berizin dan seeder sintetis. Jangan membuat ulang DB, DROP, TRUNCATE, mengganti plugin autentikasi atau konfigurasi server.
- [Keamanan](docs/standards/SECURITY_PRIVACY.md) berlaku di setiap jalur. Hanya orang tua login. Verifikasi consent, sesi, peran dan ownership setiap resource termasuk cache. Rahasia hanya di konfigurasi lokal yang diabaikan Git atau secret store. Jangan mencatat token, kredensial atau identitas anak. Tanpa iklan tertarget maupun chat publik.

## Tata kelola desain

- Semua UI wajib memakai [Luminova Design System](docs/design/MASTER_DESIGN_SYSTEM.md) dan [katalog](docs/design/COMPONENT_LIBRARY.md). Cari ekspor yang tersedia dahulu. Hindari sistem per fitur dan nilai hardcoded bila token ada. Update showcase saat menambah komponen dan jalankan `npm run test:visual` untuk perubahan komponen utama.
- Semua animasi wajib memakai sistem gerak global dengan lifecycle yang jelas. Dilarang membuat loop global tanpa cleanup, mengubah palet master atau karakter gerak tanpa izin PO, dan memakai aset tanpa lisensi yang sesuai. Aksesibilitas serta respons input selalu mendahului efek sinematik. Periksa diff sebelum mengubah referensi visual.

- Halaman publik wajib mengikuti [panduan beranda](docs/design/LANDING_PAGE_DESIGN.md), sistem desain, Luminova Engine, sistem karakter, pengelola grafis, runtime dan token gerak bersama. Jangan menduplikasi renderer. Wajib sediakan alternatif yang aksesibel, dukungan gerak terbatas dan perlindungan anak. Dilarang memalsukan autentikasi, statistik atau ketersediaan fitur. Periksa tampilan langsung dan ukur performa setiap perubahan visual besar.

## Karakter

- Semua karakter menggunakan [Luminova Character System](docs/engine/CHARACTER_SYSTEM.md), kontrak rig bersama, Animator, sistem ekspresi, socket, aturan kompatibilitas dan pustaka material terpusat. Gunakan [pipeline Blender Python](docs/engine/ASSET_PIPELINE.md) yang dapat diulang. Perubahan arah seni atau rig baru membutuhkan alasan teknis dan persetujuan PO.
- Gunakan karya orisinal atau berlisensi sah. Jaga inklusi dan keamanan anak. Jangan meminta biometrik atau foto. Validasi GLB, periksa deformasi dan clipping secara visual serta jalankan benchmark sebelum menerima perubahan karakter.

## Workflow lokal

Gunakan [panduan setup](README.md) dari root. Jalankan `npm run verify:env`, lalu `npm run dev` bila server belum berjalan. `npm run test:assets` membuat ulang aset DEV. Gunakan saat diperlukan untuk setup atau regenerasi yang diizinkan. Untuk menghentikan, gunakan Ctrl+C atau `npm run stop`. Jangan menghentikan proses lain berdasarkan nomor port. Pastikan endpoint status dan halaman diagnostik tetap khusus development. Periksa `npm run lint`, `npm run build`, `npm test` dan `npm run test:production` sesuai dampak.

## Syarat selesai

- Pastikan kesiapan tugas sebelum implementasi. Penuhi kriteria tugas dan fase sesuai tata kelola. Gunakan Luminova Lab (studio dan playground DEV) untuk tinjauan visual yang relevan. Jalankan [uji yang relevan](docs/standards/TESTING_STRATEGY.md), cek diff termasuk berkas baru, isolasi profil, aksesibilitas dan regresi. Ukur [anggaran](docs/standards/PERFORMANCE_BUDGET.md) sebelum mengklaim performa.
- Setelah menyelesaikan pekerjaan, wajib perbarui [PROGRESS](docs/management/PROGRESS.md) dan [HANDOVER](docs/management/HANDOVER.md). Sebelum menghentikan sesi, termasuk jika pekerjaan terputus, catat bagian yang selesai, berkas yang masih berubah, uji yang gagal atau belum dijalankan, hambatan, izin dan langkah berikut yang dapat diulang. Catat dasar keputusan di repositori tanpa rahasia.
- Dokumentasikan perubahan signifikan. Sinkronkan spesifikasi pemilik, tautan, [keputusan](docs/management/DECISION_LOG.md), [perubahan](docs/management/CHANGELOG.md) dan status. Catat asumsi, risiko, mitigasi, blocker dan bukti. Jalankan `npm run verify:docs` untuk perubahan dokumentasi. Jangan simpan kredensial atau rahasia dalam dokumen. Periksa kembali status Git tanpa melakukan commit atau push tanpa izin.
- Laporkan berkas berubah, hasil nyata, uji yang belum dijalankan dan keputusan PO yang tertunda. Pisahkan uji statis, mock, browser, perangkat dan DB live. Jangan menyatakan lulus tanpa bukti atau memulai fase berikutnya otomatis.
