# Phase 06 · Dua metode autentikasi dan akun orang tua

**19 Desember 2026 · IN REVIEW · READY WITH LIMITATIONS**

[Halaman masuk](http://127.0.0.1:5173/masuk) · [Sistem autentikasi](../architecture/AUTHENTICATION_SYSTEM.md) · [Kontrak HTTP](../architecture/API_SPECIFICATION.md) · [Model data](../architecture/DATABASE_SCHEMA.md) · [Titik lanjut](HANDOVER.md).

## Hasil dan batas

Pendaftaran, login email, pemulihan dan pengelolaan sesi telah dibuktikan secara lokal dengan penyimpanan MariaDB. Pengguna tidak wajib memiliki akun Google. Google tetap opsional dan diuji menggunakan provider sintetis. OAuth Google nyata dan pengiriman ke kotak masuk eksternal belum diverifikasi. Belum ada penerimaan PO atau izin untuk Phase 07.

Satu ID orang tua menampung metode lokal, Google atau keduanya setelah penautan eksplisit. Alamat yang sama tidak menyebabkan penggabungan otomatis. Google memakai pasangan issuer dan subject serta email yang tervalidasi saat membuat atau menautkan identitas. Persetujuan syarat dan privasi akun terpisah dari izin pemrosesan data anak. Semua sesi terautentikasi tetap `pending_guardian`.

## Migrasi dan bukti penyimpanan

- Sebelum penerapan, periksa target `luminova` development, MariaDB 10.4.22, InnoDB, utf8mb4_general_ci dan FK aktif pada koneksi aktual. Skema kosong, termasuk tabel, view, trigger, routine dan event. Definisi skema serta inventaris kosong direkam dan dibaca ulang di `.local/phase06/`. Ini acuan pemulihan sebelum DDL pertama, bukan cadangan data setelah penggunaan.
- [Migrasi belum terpakai sebelumnya](../../backend/app/Database/Migrations/2026-12-19-000001_CreateParentIdentity.php) diperluas sebelum eksekusi pertama. Keberhasilannya dicocokkan dengan tabel riwayat CI4. Delapan tabel aplikasi dan satu tabel riwayat terverifikasi InnoDB dan utf8mb4. Tujuh FK ke `parents`. Tidak ada operasi penghapusan, reset data atau perubahan konfigurasi global.
- Setelah pengujian browser, SELECT agregat khusus dua akun sintetis menemukan satu akun menunggu verifikasi, satu terverifikasi, dua kredensial Argon2id, dua metode lokal, dua persetujuan akun, satu reset terpakai dan nol sesi uji tanpa pencabutan. Kedua akun sintetis tetap ada. Angka ini bukan jumlah seluruh pengguna database.

## Uji integrasi yang dijalankan

| Lingkungan | Prosedur dan hasil |
|---|---|
| Login manual pengguna di lingkungan development | Pengguna mengonfirmasi berhasil masuk dengan email dan kata sandi. Pemeriksaan baca-saja di MariaDB menunjukkan satu login baru, satu sesi aktif terbatas dan email terverifikasi. Tampilan tetap mengunci akses keluarga tanpa persetujuan pemrosesan data anak. Pemeriksaan ini tidak menguji pengiriman email. |
| Chrome dan API development, SMTP serta Google kosong | Daftar lewat dialog, terima informasi pengiriman belum dikonfigurasi, masuk terbatas, muat ulang, verifikasi ulang sandi, masuk dari dua konteks, keluar dari semua perangkat, cek sesi lama berakhir. Masuk lagi dari profil baru lalu keluar. Semua langkah lulus. Cookie HttpOnly dan SameSite=Lax diperiksa. |
| Chrome dan proses PHP uji terpisah, MariaDB yang sama | Pengiriman benar-benar melewati SMTP loopback dengan penampung di memori. Tiga pesan diterima untuk verifikasi, reset dan pemberitahuan perubahan. Konfirmasi lewat tautan dan reset lulus. Setelah proses PHP uji dihentikan lalu dimulai ulang dan konteks browser diganti, sandi lama ditolak dengan 401 dan sandi baru diterima dengan 200. Layanan utama tetap berjalan. |
| SQLite memori dan provider sintetis | Duplikasi, validasi, gangguan SMTP, kirim ulang, token kedaluwarsa atau terpakai, pencabutan dan isolasi sesi, penautan dua arah, kepemilikan, batas waktu, otorisasi, FK, state, nonce, PKCE, tanda tangan dan klaim Google, CSRF, Origin, pembatasan serta kegagalan DB. |
| Browser dan aksesibilitas | ID/EN, keyboard, validasi konfirmasi, indikator kekuatan, tampilan sandi, offline, layanan gagal, pemulihan dan dialog pada lebar 320, 390, 768 dan 1440 px. Dialog tidak meluap secara horizontal. Pemeriksaan axe terarah tidak melaporkan pelanggaran dalam sampel ini. Tampilan login dan pendaftaran ditinjau langsung di Chrome. |
| Belum diuji | OAuth Google dengan klien nyata, HTTPS pada perangkat fisik, pengantaran SMTP eksternal dan pembaca layar. |

Tidak ada perubahan arah seni, aset 3D atau mesin animasi. Dialog memakai komponen, token dan perilaku gerak yang ada. Tidak ada pengukuran performa perangkat baru. Build memberi peringatan ukuran untuk StageCanvas 541,34 kB dan index 563,23 kB setelah minifikasi. Pengukuran [Phase 05](PHASE_05_REPORT.md) tetap historis.

## Pemeriksaan otomatis

| Perintah dari root | Hasil akhir |
|---|---|
| `npm run verify:env` | Lulus, PHP 8.4 proyek dan dependency tersedia |
| `npm run lint` | Lulus, termasuk 75 berkas PHP |
| `npm run typecheck` | Lulus |
| `npm run build` | Lulus dengan dua peringatan ukuran |
| `npm run test:frontend` | 52/52 |
| `npm run test:backend` | 27/27, 347 asersi. Urutan acak seed 19 juga lulus |
| `npm run test:api` | 8/8 melalui backend dan proksi |
| `npm run test:e2e` | 34/34 di Chrome, termasuk regresi Phase 01–05 |
| `npm run test:visual` | 28/28 tanpa mengganti acuan |
| `npm run test:production` | 4/4 termasuk penolakan login HTTP dalam mode produksi |
| `npm run verify:docs` | 5/5 untuk struktur, rujukan dan konsistensi. Hasil ini tidak membuktikan fungsi aplikasi. |

**Hasil percobaan sebelumnya.** Dua uji API sempat menolak nama atribut yang mengandung kata password. Penanda kini `hasLocal` tanpa melonggarkan pemeriksaan. Dua pengujian PHPUnit tambahan sempat gagal akibat posisi kode galat dan status HTTPS yang terbawa. Asersi dan isolasi tes sudah dikoreksi. Pemeriksaan awal dokumen 1/5 menjadi 5/5 setelah dokumen yang diperlukan tersedia. Saat pemeriksaan koneksi lanjutan, MySQLi sempat gagal dengan kode 2002. Percobaan ulang berhasil tanpa perubahan konfigurasi. Pantau kestabilan jaringan development.

## Risiko dan keputusan berikutnya

1. Gunakan [panduan konfigurasi](../architecture/AUTHENTICATION_SYSTEM.md) untuk menyiapkan klien Google uji pada origin HTTPS, redaksi log callback dan SMTP uji berizin. Jangan menyimpan kredensial, tautan atau identitas nyata di repositori.
2. Tinjau kebijakan akun, pembuktian wali, pengiriman sinkron, retensi, dukungan MariaDB, TLS dan hak minimum. Login atau verifikasi email tidak memberi izin keluarga. Perlu persetujuan terpisah untuk pengujian eksternal dan pembukaan fase berikutnya.
3. Hentikan pengembangan di Phase 06. [D34](DECISION_LOG.md) menetapkan lingkup yang diizinkan. Tinjauan Phase 03–05 yang belum ditutup tetap terpisah.

## Inventaris workspace

Branch `main`, dasar `6a2f2fc`. 29 berkas berubah dan 26 berkas baru. Daftar ini mencakup perubahan yang sudah ada sebelum pekerjaan lanjutan. Belum ada staging, commit, push atau deployment. Berkas baru perlu ikut dalam peninjauan karena belum tersedia pada salinan Git lain.

### Backend

- Diubah. `backend/.env.example`, `backend/app/Config/Cookie.php`, `backend/app/Config/Filters.php`, `backend/app/Config/GoogleIdentity.php`, `backend/app/Config/Routes.php`, `backend/app/Config/Services.php`, `backend/app/Config/Session.php`, `backend/app/Http/ApiResponse.php`, `backend/app/Identity/AuthenticationService.php`, `backend/composer.json`, `backend/composer.lock`.
- Baru. `backend/app/Controllers/Api/V1/IdentityController.php`, `backend/app/Database/Migrations/2026-12-19-000001_CreateParentIdentity.php`, `backend/app/Filters/IdentityRequest.php`, `backend/app/Identity/AccountMailer.php`, `backend/app/Identity/GoogleOpenId.php`, `backend/app/Identity/GoogleProvider.php`, `backend/app/Identity/IdentityRepository.php`, `backend/app/Identity/LocalAccount.php`, `backend/app/Identity/ParentAuthentication.php`, `backend/tests/unit/IdentityTest.php`.

### Frontend

- Diubah. `frontend/src/app/session.tsx`, `frontend/src/features/landing/Navigation.tsx`, `frontend/src/features/landing/copy.ts`, `frontend/tests/landing.spec.ts`.
- Baru. `frontend/src/features/landing/ParentSignIn.tsx`, `frontend/src/features/landing/account.css`, `frontend/src/features/landing/accountCopy.ts`, `frontend/tests/identity.spec.ts`.

### Pengujian dan orkestrasi

- Diubah. `package.json`, `tests/api.test.mjs`, `tests/production.test.mjs`.
- Baru. `tests/documentation.test.mjs`.

### Dokumentasi dan tata kelola

- Diubah. `AGENTS.md`, `README.md`, `docs/architecture/API_SPECIFICATION.md`, `docs/architecture/DATABASE_SCHEMA.md`, `docs/architecture/TECHNICAL_ARCHITECTURE.md`, `docs/management/CHANGELOG.md`, `docs/management/DECISION_LOG.md`, `docs/management/PROGRESS.md`, `docs/management/ROADMAP.md`, `docs/standards/SECURITY_PRIVACY.md`, `docs/standards/TESTING_STRATEGY.md`.
- Baru. `CONTRIBUTING.md`, `docs/architecture/AUTHENTICATION_SYSTEM.md`, `docs/management/HANDOVER.md`, `docs/management/PHASE_06_REPORT.md`, `docs/prompts/DEVELOPMENT_RESUME.md`, `docs/prompts/PROJECT_HANDOVER.md`, `docs/standards/DEVELOPMENT_GOVERNANCE.md`, `docs/standards/PROJECT_CONTINUITY.md`, `docs/templates/HANDOVER_TEMPLATE.md`, `docs/templates/PHASE_REPORT_TEMPLATE.md`, `docs/templates/TASK_REPORT_TEMPLATE.md`.

## Arsip implementasi Google sebelum perluasan

Catatan berikut merekam uji awal saat login hanya melalui Google. Untuk struktur MariaDB, ketersediaan login HTTP development dan status pengujian saat ini, gunakan bagian teratas.

**19 Desember 2026 · Integrasi lokal dengan batasan.** Permintaan Teguh membuka [Phase 06](ROADMAP.md). Jalur login tersedia dalam kode. Login nyata belum aktif. Phase 07, kurikulum, aset 3D dan rilis tidak dikerjakan. Penerimaan Phase 05 tetap terpisah.

### Alur yang dapat diperiksa

1. Beranda publik tetap dapat dijelajahi tanpa akun. Saat [dialog masuk](../../frontend/src/features/landing/ParentSignIn.tsx) dibuka, [adapter](../../frontend/src/app/session.tsx) membaca sesi. Mode lokal HTTP menampilkan pemberitahuan dan tombol kembali. Pada lingkungan yang siap, orang tua mendapat penjelasan data yang dipakai sebelum menekan tombol Google.
2. [CI4](../../backend/app/Controllers/Api/V1/IdentityController.php) memeriksa CSRF, [Origin, jenis dan ukuran masukan serta batas percobaan](../../backend/app/Filters/IdentityRequest.php). Sesi menyimpan satu permintaan selama maksimal 10 menit. Memulai permintaan baru menggantikan yang sebelumnya. Scope hanya `openid`. Browser menerima URL otorisasi, tanpa rahasia aplikasi, verifier, access token atau refresh token.
3. [Layanan autentikasi](../../backend/app/Identity/ParentAuthentication.php) memeriksa state, sesi dan masa berlaku. Permintaan valid dikonsumsi sebelum menukar kode dengan PKCE S256. [Adapter Google](../../backend/app/Identity/GoogleOpenId.php) membaca kunci publik Google melalui HTTPS pada setiap pertukaran dan memeriksa tanda tangan RS256, issuer, audience, azp bila relevan, waktu, nonce dan subject. Acuan teknisnya [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect) dan [pustaka PHP JWT](https://github.com/googleapis/php-jwt). Callback kembali ke `/masuk` tanpa meneruskan query. Pesan hasil tidak memuat identitas.
4. [Penyimpanan](../../backend/app/Identity/IdentityRepository.php) mengikat akun dengan issuer dan subject, menyimpan digest penanda sesi, lalu merotasi cookie dan CSRF. Sesi berakhir setelah 30 menit tanpa aktivitas atau 8 jam sejak login. Angka ini memakai usulan lokal dalam [standar keamanan](../standards/SECURITY_PRIVACY.md). Verifikasi ulang mengganti sesi hanya untuk pemilik yang sama dan mempertahankan batas absolut. Logout mencabut sesi di server. Dialog pada tab lain memeriksa ulang sesi lewat BroadcastChannel dan saat halaman kembali dari cache riwayat.
5. **Batas wali tetap tertutup.** Login dan verifikasi ulang akun hanya menghasilkan `pending_guardian`. Tidak ada hak pengelolaan keluarga, profil atau persetujuan otomatis. Tabel riwayat persetujuan disiapkan untuk keputusan D10. Belum ada endpoint penulisan persetujuan. Lihat [D31 dan D32](DECISION_LOG.md) serta [kontrak REST](../architecture/API_SPECIFICATION.md).

### Prasyarat uji integrasi nyata

- Pakai lingkungan uji terisolasi, akun uji orang dewasa dan origin HTTPS yang sama untuk SPA dan API. Redaksi query callback di server web, proxy, APM dan log akses sebelum menguji. Pastikan browser menerima cookie `luminova_session` Secure, HttpOnly, SameSite=Lax, Path=/ tanpa Domain. Server lokal HTTP tetap untuk demonstrasi tanpa login.
- Jalankan instalasi dari lock sesuai [README](../../README.md) menggunakan PHP 8.4 dengan cURL dan OpenSSL. Kredensial dan redirect hanya pada konfigurasi server privat. `app.baseURL` memakai root origin HTTPS. Nilai `GOOGLE_REDIRECT_URI` harus cocok persis dengan origin tersebut diikuti `/api/v1/auth/google/callback` dan entri klien web Google. Gunakan `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` dari pengelola lingkungan. Konfigurasi lokal yang diperiksa masih kosong.
- **Jangan menerapkan migrasi pada DB aktif tanpa izin.** SELECT metadata pada 19 Desember mengonfirmasi MariaDB 10.4.22, InnoDB, utf8mb4_general_ci, nol objek tabel/view dan pemeriksaan FK mati pada koneksi itu. [Migrasi aditif](../../backend/app/Database/Migrations/2026-12-19-000001_CreateParentIdentity.php) memeriksa konflik nama dan FK. Tinjau koneksi terisolasi, hak minimum, TLS, FK aktif, cadangan dan rencana pemulihan. Setelah izin terpisah, tinjau daftar migrasi dan terapkan hanya migrasi yang disetujui. Jangan menghapus tabel saat menonaktifkan login. Tidak ada seed identitas.
- Uji login, pembatalan, pemilik berbeda, verifikasi ulang, penutupan tab, logout dan masa berlaku melalui Google nyata. Tinjau kebijakan retensi dan penghapusan sesi lama sebelum mengaktifkan penyimpanan nyata. Metode pembuktian wali independen dan kebijakan per tujuan menunggu PO serta penelaah privasi. Autentikasi Google saja tidak memenuhi syarat tersebut.

### Bukti lokal

| Pemeriksaan | Hasil dan batas |
|---|---|
| Lingkungan dan kualitas | `npm run verify:env`, lint, typecheck dan build lulus. Dua peringatan ukuran JS di atas 500 kB. Composer memasang satu pustaka baru, firebase/php-jwt 7.3.1. Tidak ada advisori yang dilaporkan saat instalasi. Validasi Composer mencatat lisensi proyek belum dinyatakan dan pin CI4 4.7.7. |
| Backend | 21/21 dengan 273 asersi pada urutan biasa dan acak (seed 19). [PHPUnit](../../backend/tests/unit/IdentityTest.php) memakai SQLite memori, sesi CI4 uji, respons HTTP Google sintetis dan kunci RSA sementara. Mencakup state, nonce, PKCE, token, penolakan, replay, masa berlaku, reauth, CSRF, Origin, pembatasan, callback dan logout. |
| API dan frontend | `npm run test:api` 8/8 melalui CI4 dan proksi lokal termasuk SELECT diagnostik serta penolakan login pada HTTP. Vitest 52/52, pengujian build produksi 4/4. |
| Chrome | `npm run test:e2e` 32/32. Tiga [skenario identitas](../../frontend/tests/identity.spec.ts) memakai respons sintetis, termasuk aksi keyboard, dialog sempit 320 px, axe, pembatalan, verifikasi ulang dan logout lintas tab. Uji beranda memakai respons HTTP lokal untuk status nonaktif. |
| Visual | `npm run test:visual` 26/28 pada percobaan awal. Galeri Lumi dan bagian Fondasi melewati batas waktu. Pengulangan penuh 28/28 tanpa mengganti acuan atau menaikkan timeout. |
| Dokumentasi | `npm run verify:docs` 1/5 sebelum dan sesudah pekerjaan. Tautan internal lulus. Empat pemeriksaan lain bergantung pada panduan kontribusi, tata kelola, SOP, templat dan prompt yang belum tersedia pada checkout ini. Tidak mengubah skrip atau melonggarkan syarat uji tersebut. |

Ulangi uji dari root dengan dua layanan lokal aktif sesuai [panduan operasi](../../README.md). Untuk kasus masuk saja, jalankan `npm run test:backend` dan `npm --prefix frontend run e2e -- tests/identity.spec.ts`. Uji otomatis ini tidak membuktikan pertukaran Google nyata, konfigurasi log infrastruktur, cookie HTTPS di perangkat fisik atau kompatibilitas DDL MariaDB. Tidak ada migrasi pada DB aktif, commit, push atau deployment.
