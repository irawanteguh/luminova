# Berkontribusi di Luminova

Luminova adalah petualangan edukasi 3D di web untuk anak mulai usia 3 tahun bersama orang tua. Panduan ini berlaku untuk pengembang, desainer, seniman, penguji, kontributor lain dan agen. Teguh adalah Product Owner (PO).

## Mulai dari kondisi yang ada

1. Baca [aturan operasional](AGENTS.md), [serah terima](docs/management/HANDOVER.md), [progres](docs/management/PROGRESS.md), [roadmap](docs/management/ROADMAP.md) dan [keputusan terkait](docs/management/DECISION_LOG.md), dalam urutan itu. Ikuti [SOP sesi](docs/standards/PROJECT_CONTINUITY.md).
2. Periksa direktori, branch, revisi dan pekerjaan lokal dengan `git status -sb`, `git log -1 --oneline`, `git diff` dan `git diff --cached`. Periksa berkas baru secara terpisah. Cocokkan tugas dengan kode, aset dan pengujian yang relevan. Jangan membuang atau mengulang pekerjaan yang sudah ada.
3. Ikuti [setup proyek](README.md) jika diperlukan. Jalankan `npm run verify:env` dari root. Jika layanan belum aktif, gunakan `npm run dev` untuk pengujian lokal. Pertahankan PHP 8.4 khusus proyek dan PHP 7.4 legacy. Jangan menimpa konfigurasi atau membuat ulang database.
4. Pastikan tujuan, batas, prasyarat, kriteria uji dan kewenangan jelas sesuai [tata kelola](docs/standards/DEVELOPMENT_GOVERNANCE.md). Pisahkan usulan tambahan. Perubahan fundamental, perubahan data dan pembukaan fase memerlukan persetujuan PO.

## Pilih acuan dan pemeriksaan sesuai perubahan

| Lingkup | Acuan dan bukti |
|---|---|
| Kode dan API | [Konvensi](docs/standards/CODING_STANDARDS.md), [arsitektur](docs/architecture/TECHNICAL_ARCHITECTURE.md), [kontrak](docs/architecture/API_SPECIFICATION.md). Periksa lint, tipe, unit, integrasi dan build yang terdampak. Untuk bug, rekam reproduksi dan uji regresi. |
| UI dan gerak | [Sistem desain](docs/design/MASTER_DESIGN_SYSTEM.md), [gerak](docs/design/MOTION_GUIDELINES.md) dan [aksesibilitas](docs/standards/ACCESSIBILITY.md). Coba tampilan aktual, responsivitas, keyboard, sentuhan, pengurangan gerak dan keadaan gagal. |
| Karakter dan aset | [Sistem karakter](docs/engine/CHARACTER_SYSTEM.md) serta [pipeline](docs/engine/ASSET_PIPELINE.md). Periksa sumber dan lisensi, manifest, rig, deformasi, LOD, performa dan pelepasan sumber daya. Regenerasi dapat menimpa ekspor lokal. |
| Pengujian | Ikuti [strategi](docs/standards/TESTING_STRATEGY.md) dan [anggaran](docs/standards/PERFORMANCE_BUDGET.md). Laporkan lingkungan, ekspektasi, hasil, bukti dan keterbatasan. Pisahkan simulasi dari pengukuran perangkat fisik. |
| Dokumen | Cek tautan dan konteks aktual. Jalankan `npm run verify:docs`. Baca juga isi dokumen karena pemeriksaan struktur tidak membuktikan implementasi. |

Untuk tinjauan visual gunakan **Luminova Lab**, yaitu [Creative Studio](http://127.0.0.1:5173/dev/design-system), [Lab Gerak](http://127.0.0.1:5173/dev/motion), [Playground](http://127.0.0.1:5173/dev/3d-playground) dan [Studio Lumi](http://127.0.0.1:5173/dev/character-studio) di development. Perbarui contoh terkait dan uji juga halaman yang menggunakan komponen tersebut. Periksa perbedaan gambar sebelum menerima acuan baru.

## Bekerja dan menyerahkan hasil

- Rencanakan perubahan terarah, implementasikan, uji, perbarui dokumentasi, periksa checkpoint dan serahkan pekerjaan. Jangan menambah dependensi yang menduplikasi fungsi. Tinjau perubahan lockfile, keamanan, lisensi dan biaya muat.
- Ikuti [aturan privasi](docs/standards/SECURITY_PRIVACY.md). Gunakan data sintetis dan akses minimum. Hindari kredensial, identitas anak dan informasi privat dalam Git, bukti visual, log maupun dokumen.
- Periksa seluruh perubahan termasuk berkas baru. Sertakan sumber, lockfile terkait, aset runtime dan bukti yang memang dilacak. Biarkan hasil lokal dan konfigurasi privat tetap diabaikan. Jangan melakukan operasi Git destruktif, commit atau push tanpa otorisasi yang berlaku. Gunakan pesan commit yang menjelaskan perubahan.
- Perbarui handover dan progres. Sinkronkan [riwayat perubahan](docs/management/CHANGELOG.md) dan keputusan sesuai dampak. Saat berhenti, jelaskan bagian yang belum selesai, pengujian yang gagal, persetujuan tertunda dan berkas yang hanya tersedia lokal.
- Pilih [templat](docs/templates/) sesuai ukuran pekerjaan. Untuk tugas kecil cukup perbarui catatan yang terdampak. Untuk penutupan fase, gunakan laporan fase dan tunggu penerimaan PO. [Instruksi siap pakai](docs/prompts/) membantu melanjutkan atau menyerahkan pekerjaan.
