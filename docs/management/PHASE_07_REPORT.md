# Phase 07 · Profil anak dan pengelolaan keluarga

**19 Desember 2026 · IN REVIEW · READY WITH LIMITATIONS**

[Ruang keluarga](http://127.0.0.1:5173/keluarga) memakai identitas orang tua Phase 06 dan menyimpan konteks profil di sesi server. Mode P, P+ dan A dapat diuji dengan keluarga sintetis. Akun nyata tetap menunggu keputusan D10. Pengelolaan mencakup profil awal, tambah, edit, pilih, ganti, privasi, pengaturan, batas sesi dan permintaan hapus. Lihat [kontrak keluarga](../architecture/FAMILY_MANAGEMENT.md).

## Database

Teguh menyetujui perubahan skema dan eksekusi aditif. Migrasi `2026-12-19-000002` tercatat pada 19 Desember 2026 pukul 13.35 WIB di MariaDB development `luminova`. Definisi sembilan tabel sebelum migrasi disimpan lokal tanpa isi akun. Pemeriksaan sesudah migrasi menemukan 12 tabel InnoDB utf8mb4, FK aktif, tiga tabel baru kosong dan semua sesi lama tanpa profil aktif.

| Perubahan | Relasi |
|---|---|
| `children` | Banyak profil per `parents`; ID publik acak, status, versi, deduplikasi dan durasi |
| `child_settings` | Satu baris preferensi dan versi per profil |
| `deletion_jobs` | Satu permintaan per profil dengan FK gabungan parent–child |
| `family_sessions.active_child_id` | FK gabungan ke `children(parent_id,id)` |
| `consents` | Tabel existing, tujuan terpisah `child_profiles` |

## Berkas Phase 07

- Baru di backend. `FamilyController.php`, `FamilyService.php`, `GuardianVerifier.php`, `DeletionProcessor.php`, `CreateFamilyProfiles.php`, `FamilyTest.php`.
- Diubah di backend. `Routes.php`, `Services.php`, `IdentityController.php`, `IdentityRepository.php`, `IdentityRequest.php`, `ApiResponse.php`.
- Baru di frontend. `FamilyPage.tsx`, `family.css`, `family.spec.ts`. Integrasi navigasi pada `App.tsx` dan `ParentSignIn.tsx`.
- Dokumentasi. [Progres](PROGRESS.md), [serah terima](HANDOVER.md), [riwayat](CHANGELOG.md), [keputusan](DECISION_LOG.md), [kontrak](../architecture/FAMILY_MANAGEMENT.md) dan spesifikasi terkait.

## Pengujian

- SQLite terisolasi. PHPUnit 32/32 dengan 424 asersi. Lima tes Phase 07 mencakup dua keluarga dengan masing-masing dua profil, CRUD, versi stale, idempotensi, pergantian mode, kedaluwarsa, durasi dari server, CSRF, respons no-store, dan E02/E03/E07. Pemroses hapus diuji dengan kegagalan sintetis, rollback, percobaan ulang dan replay pada profil hasil simulasi restore.
- Chrome. Empat skenario Phase 07 lulus. Halaman nyata menampilkan masuk dan gerbang mempertahankan pembatasan. Skenario dengan respons sintetis menguji sembilan lebar layar 320–1920 px, ID/EN, keyboard, preferensi gerak terbatas, tambah profil pertama dan respons terlambat setelah sesi berubah. [Tangkapan layar kartu sintetis](../../.local/phase07/family-profiles.png).
- MariaDB development. Verifikasi skema, migrasi dan relasi aktual. Skenario membuat serta menghapus profil dijalankan di database pengujian. Belum ada uji profil end-to-end melalui akun nyata atau pemulihan backup MariaDB.
- Regresi. Lulus verifikasi lingkungan, lint 81 berkas PHP, tipe, build, frontend 52/52 dan API 8/8. Build melaporkan dua bundel JavaScript melebihi 500 kB. Visual 28/28 dengan acuan yang sama, mode produksi 4/4 dan dokumentasi 5/5. PHPUnit juga lulus dalam urutan acak seed 19.

- Regresi browser. Run utama mencatat 35/37. Dua tes berhenti saat Playwright menutup konteks karena folder artefak terpakai bersamaan (ENOENT). Keduanya lulus 2/2 saat diulang dengan folder hasil terpisah. Skenario onboarding dan respons terlambat yang ditambahkan setelah run utama lulus bersama rangkaian khusus keluarga 4/4. Gangguan awal CSRF pada harness, pencocokan header dan lint telah dikoreksi dan uji terkait lulus saat diulang.

## Batas kesiapan

D10 masih memerlukan metode bukti wali dan bukti ulang, versi materi privasi yang disetujui, retensi, pemroses penghapusan nyata dan prosedur pemulihan. Mode anak menampilkan profil aktif. Audio lanjutan, panduan, narasi dan saran jeda disimpan sebagai preferensi untuk fase gameplay. Google nyata dan SMTP eksternal masih mengikuti batas Phase 06. Phase 08 menunggu penerimaan PO dan izin fase tersendiri.
