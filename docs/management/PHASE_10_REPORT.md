# Phase 10 · Kebun Lentera

**Phase 10 · IN REVIEW · READY WITH LIMITATIONS**

19 Desember 2026 WIB · Dasar main@cf0d52b · [Main langsung](http://127.0.0.1:5173/dev/adventure?world=color-kingdom&stage=kebun-lentera&play=color) · [Peta](http://127.0.0.1:5173/dev/adventure) · [Mode simbol](http://127.0.0.1:5173/dev/adventure?world=color-kingdom&stage=kebun-lentera&play=symbol)

## Hasil

MVP sintetis dapat dimainkan dari peta sampai ringkasan dan kembali. Temukan Cahaya memakai contoh tanpa skor dan dua opsi. Pasangkan Cahaya mengganti target dan mengacak dua opsi. Lentera Ajaib memberi tiga pilihan. Tiap level membutuhkan satu pencocokan oleh pemain. Ada bantuan bertahap, jeda, lanjut, keluar, mulai ulang, pemulihan setelah refresh, ID/EN, sentuhan, drag, pilihan lalu tujuan, sekali ketuk, keyboard dan kontrol DOM. Narasi hanya tersedia bila peramban memiliki suara lokal sesuai bahasa.

[Mesin](../engine/LEARNING_ENGINE.md) dan [template](../engine/GAME_TEMPLATE.md) memisahkan rubrik dari scene. Server memvalidasi profil, challenge, urutan, versi dan kunci idempoten. Checkpoint, hasil dan ledger satu transaksi. Satu bintang per profil per stage logis. Mode simbol dilaporkan terpisah. Ringkasan faktual tidak menyatakan mastery.

Perubahan utama berada di backend/app/Learning, FamilyService, DeletionProcessor, Routes, PracticeController, migrasi 000004, config/adventure.json, frontend/src/features/adventure dan pengembalian referensi portal dari stage landing. Bukti ada di FamilyTest, adventure.spec.ts, lantern.spec.ts dan lantern-audit.mjs. Perubahan lokal belum di-commit.

## Database dan akses

MariaDB luminova pada 10.12.120.58 sempat timeout. Pemeriksaan ulang baca-saja menemukan 12 tabel, migrasi identitas dan keluarga terpasang. CreateAvatars dan CreateLearning belum diterapkan. Tidak ada perubahan MariaDB. Migrasi enam tabel diuji pada SQLite terisolasi. [Rincian skema](../architecture/DATABASE_SCHEMA.md) · [API](../architecture/API_SPECIFICATION.md).

DEV memakai SQLite privat server dan profil sintetis terikat sesi browser. Jalur keluarga memakai FamilyService dan tetap dikunci D10. Login ulang dan isolasi diuji dengan fixture, tanpa akun atau data anak nyata. Belum ada validasi D11. Tidak ada perluasan ekonomi hadiah.

## Pengujian

| Skenario | Bukti sintetis dan batas |
|---|---|
| E01 | Lulus terpisah. SQLite menguji dua keluarga × dua anak, identitas sintetis, aktivasi, avatar, tiga level, masuk ulang dan satu bintang. Chrome bermain dari peta dengan profil DEV. |
| E02 | Lulus. ID saudara dan sesi keluarga lain ditolak. Tes peta memeriksa pergantian profil dan pembersihan konteks. |
| E03 | Lulus. Pencabutan consent memblokir sesi belajar lama dan replay izin. |
| E04 | Lulus. Chrome memutus respons setelah commit, mengulang niat dan menyelesaikan tantangan dari dua tab. PHP menguji konflik dan ledger. Kontensi InnoDB belum diuji. |
| E05 | Lulus. Retry mempertahankan soal, tiga hint, jeda, lanjut, muat ulang, checkpoint setelah kedaluwarsa dan penolakan ketika jatah habis. |
| E06 | Lulus. Chrome dengan nol kanvas WebGL, suara dimatikan, reduced motion dan tanpa drag. Kehilangan konteks pada submit diuji terpisah. |
| E07 | Lulus pada SQLite memori. Gagal lalu ulang job, pemulihan dengan daftar penghapusan, semua profil satu keluarga dan isolasi keluarga kedua. Tidak menghapus akun orang tua nyata. |
| E08 | Lulus pada simulasi aset gagal, manifest avatar lama, versi tidak tersedia dan penolakan rilis lain. Belum ada penerbitan versi baru di MariaDB. |

- PHPUnit 39/39, 613 assertion. Vitest 55/55. Lint, typecheck, build, produksi 4/4. Vite memperingatkan chunk di atas 500 kB.
- API 4/8 saat koneksi database timeout, lalu 8/8 setelah koneksi pulih. Endpoint belajar diuji dengan CI4/SQLite dan HTTP DEV.
- Chrome regresi 52/53 pada putaran awal. Fixture yang hanya menyembunyikan konstruktor WebGL masih mengizinkan pembuatan konteks. Setelah perbaikan getContext, kasus tersebut lulus sendiri dan suite Phase 10 lulus 5/5. Tidak ada kegagalan tersisa yang diketahui. Regresi visual 28/28 tanpa mengganti baseline.
- Pemeriksaan SQLite DEV sesudah pengujian menemukan nol pelanggaran FK, nol kunci hadiah ganda, nol penyelesaian tanpa ledger dan nol mastery terisi.

## Visual dan kinerja

[Audit 3D dan animasi](PHASE_10_VISUAL_QA.md) · [Pose](../../.local/phase10/poses.png)

| Bukti lokal | Sebelum | Sesudah |
|---|---|---|
| Desktop | [Awal](../../.local/phase10/desktop-before.png) | [Permainan](../../.local/phase10/desktop.png) |
| Ponsel | [Awal](../../.local/phase10/mobile-before.png) | [Permainan](../../.local/phase10/mobile.png) |
| Ringkasan | [Awal](../../.local/phase10/summary-before.png) | [Hasil](../../.local/phase10/summary.png) |

| Chrome lokal | FPS | p50 / p95 / p99 ms | Draw calls | Segitiga |
|---|---|---|---|---|
| Desktop 1440 × 950 sedang | 60,03 | 16,7 / 17,7 / 19,6 | 91 | 91.138 |
| Simulasi 390 × 844 rendah | 59,99 | 16,6 / 17,5 / 18,8 | 76 | 60.202 |

Sampel sekitar satu detik saat permainan aktif. Sepuluh perjalanan lengkap mempertahankan satu kanvas, satu StageCanvas, tanpa elemen audio persisten. Setelah kebun dilepas, setiap putaran kembali ke 31 geometri dan 13 tekstur. Pengukuran awal sebelum pelepasan sempat membaca kebun. Uji sekarang menunggu penghitung pelepasan. Jumlah objek renderer tidak mengukur seluruh heap, memori GPU, loop browser maupun keluaran audio fisik.

## Keputusan berikut

MVP lokal siap ditinjau. Perangkat fisik, penilaian seni, rubrik pendidikan, D10/D11, izin migrasi 08 dan 10 serta pengujian transaksi MariaDB masih terbuka. Phase 11 belum dibuka. Tidak ada commit, push atau deployment.
