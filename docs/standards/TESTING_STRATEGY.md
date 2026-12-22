# Strategi verifikasi

[Uji peta](../../frontend/tests/adventure.spec.ts) mencakup empat pilihan utama, navigasi Preschool, status terkunci dan segera hadir, fokus keyboard, pengalihan tautan lama, ID/EN, reduced motion dan ukuran desktop, tablet serta ponsel. FamilyTest memeriksa penolakan rilis dan pelepasan slot tanpa menghapus checkpoint.

Regresi mesin [Phase 10](../management/PHASE_10_REPORT.md) menggunakan Jalan Ubin, FamilyTest dengan dua keluarga sintetis dan dua anak per keluarga, serta [Chrome](../../frontend/tests/puzzle.spec.ts) dengan SQLite loopback terpisah. Uji perangkat fisik, MariaDB dan verifikasi wali nyata memerlukan bukti tersendiri.

[Bukti Phase 07](../management/PHASE_07_REPORT.md) mencakup E02, E03 dan E07 pada SQLite terisolasi serta pemeriksaan tampilan Chrome.

Pakai data sintetis, lingkungan terisolasi dan bukti yang dapat diulang. Status yang diizinkan adalah lulus, gagal, terblokir dan belum diuji. Bedakan dokumentasi, unit/mock, integrasi, browser simulasi, perangkat nyata dan layanan eksternal. Uji dilakukan sejak setiap fase, tidak ditunda seluruhnya ke fase akhir.

## Suite aktif Phase 01

Dari root ikuti [setup](../../README.md). Jalankan verifikasi environment dan pipeline sebelum memulai server. Setelah kedua server aktif jalankan lint, build, `npm test`, `npm run test:production` dan bila perlu `npm run benchmark`. Jangan menjalankan migration atau reset DB untuk suite ini.

| Lapisan | Pengujian aktual |
|---|---|
| Vitest + jsdom | Rendering React, routing, validasi env, sepuluh token, state gerak dan pelepasan resource bersama |
| PHPUnit | Isolasi group tests SQLite memory, HTTP health, ketiadaan status di testing, izin owner, consent dan mode |
| Node HTTP | GET nyata tanpa mock untuk backend langsung dan lewat Vite, response ID, header, koneksi SELECT, input tidak valid dan 404 |
| Playwright Chrome | Transisi route, GLB dan perubahan koordinat, jeda, reduced motion sistem serta manual, audio setelah klik, volume/mute, kualitas, token, viewport, context loss/restore dan 10 kali lepas-muat |
| Produksi lokal | Periksa bundle dan server PHP sementara dengan CI_ENVIRONMENT production. Health harus 200 dan status 404. Proses uji menutup server miliknya saat selesai |
| Blender dan benchmark | [Validasi GLB](../../asset-pipeline/README.md), event animasi UI serta [pengukuran terpisah](PERFORMANCE_BUDGET.md) |

Playwright menggunakan Chrome lokal, bukan simulasi API. Laporan kegagalan dan trace berada di test-results yang diabaikan Git. Jangan membagikan artefak sebelum disanitasi. Daftar berikutnya mencakup rencana fase lanjutan.

## Cakupan per lapisan

| Lapisan | Cara | Kondisi wajib |
|---|---|---|
| Phase 00 | Pemeriksaan runtime read-only, daftar file, tautan lokal, struktur Markdown, contoh JSON, aturan ignore dan status Git | Tidak ada instalasi, perubahan DB, aset atau implementasi. Bedakan bukti mesin dari laporan PO |
| Frontend | Typecheck, lint dan Vitest | Reducer, input alternatif, transisi, cue kedaluwarsa, locale, timer dan error recovery |
| Konten | Fixture terversi dan pengujian generator deterministik | Seed dapat direproduksi, solusi, hint, aset dan locale valid, graf bebas siklus dan variasi tidak bias posisi |
| Backend | PHP lint, PHPUnit, tes HTTP CI4 dan kontrak | Status error, session rotation, mode, expiry, OIDC mock, consent, ownership, schema dan replay |
| MariaDB | Integrasi pada DB uji terpisah versi sasaran setelah izin | Migration dari snapshot yang sesuai, FK, rollback transaksi data, konkurensi, indeks, seeder idempoten dan pemulihan |
| Blender/3D/audio | Validator GLB, round-trip, preview, mixer dan interupsi | Rig, morph, clip, clipping, swatch, LOD, memori, mute, pause, disposal dan restore |
| End-to-end | Playwright Chromium, Firefox dan WebKit | Login mock hingga peta, dua anak dan dua keluarga, refresh, jaringan gagal, penghapusan, keyboard dan gerbang orang tua |
| Regresi visual | Screenshot dengan seed, font, kamera, viewport, locale, waktu animasi dan GPU terkendali | Bandingkan keyframe dan state kritis. Baseline per platform, review manusia untuk perubahan. Jangan menutupi seluruh canvas dengan mask |
| Lapangan | Perangkat fisik, reviewer pendidikan, aksesibilitas, privasi dan orang tua | Uji anak setelah persetujuan yang berlaku, dapat dihentikan kapan pun. Tanpa rekaman identitas pada artefak QA |

## Matriks kandidat

- Desktop macOS Safari, Chrome, Firefox dan Windows Edge/Chrome. Uji keyboard, mouse, DPR dan layar 60 Hz.
- Tablet iPadOS Safari dan tablet Android Chrome. Uji rotasi, kehilangan fokus, sentuh, resume dan multitasking.
- Mobile iOS Safari serta Android Chrome kelas rendah dan menengah yang mendukung baseline. Tambahkan browser populer lain bila dibutuhkan audiens. Catat versi aktual dan satu versi sebelumnya yang disepakati, lalu cocokkan dengan batas CSS, build dan WebGL2.
- Chromium di CI tidak mewakili seluruh GPU. WebKit Playwright tidak menggantikan Safari perangkat. Uji tanpa WebGL2, audio diblokir, zoom, VoiceOver/TalkBack, reduced motion dan kontras tinggi. Gunakan [protokol performa](PERFORMANCE_BUDGET.md).

## Skenario penerimaan lintas modul

| ID | Tindakan | Hasil yang diharapkan |
|---|---|---|
| E01 | Login P1, buat A dan B, simpan avatar A, selesaikan tiga level, masuk ulang | A memiliki avatar, progres dan satu bintang. B tetap baru |
| E02 | Mode A mencoba ID B, parent P2 mencoba sesi A, respons A tiba setelah ganti anak | Akses ditolak tanpa bocor, respons lama tidak muncul |
| E03 | Hapus consent, ulangi callback atau gunakan sesi lama | Pemrosesan berhenti, replay dan sesi dicabut ditolak |
| E04 | Putus jaringan sesudah commit, submit ulang, dua tab menyelesaikan bersamaan | Satu penyelesaian, satu hibah, snapshot konsisten, tanpa duplikasi animasi |
| E05 | Bantuan, retry, pause, waktu habis, reload dan lanjut | Bantuan tercatat, progres terjaga, batas waktu tidak dapat direset oleh klien |
| E06 | Tanpa suara, drag atau gerak kamera, kehilangan context saat submit | Tugas tetap bisa selesai, makna feedback sama dan grant tetap tunggal |
| E07 | Hapus A, lakukan retry job dan latihan restore di lingkungan uji | A tidak dapat dibaca atau muncul kembali. B tidak terhapus. Ulangi kasus hapus keluarga secara terpisah |
| E08 | Aset rusak, manifest berganti dan versi stage ditarik | Fallback terjelaskan, tanpa evaluasi terhadap versi salah, aman saat kembali ke peta |
| E09 | Blok bersarang berlebih atau konfigurasi tanpa solusi | Ditolak sebelum publikasi/eksekusi, gameplay lain tetap berjalan |

Sebelum rilis, uji pula alur OIDC nyata dengan akun uji orang dewasa yang diizinkan, revokasi, pembatasan beban, rollback versi serta pemulihan backup. Jangan gunakan schema development bersama untuk tes yang membersihkan atau membuat ulang tabel.

Catat ID skenario, commit/build, seed, OS, perangkat, prasyarat, langkah, ekspektasi, hasil, bukti tersanitasi, pemilik tindak lanjut dan tanggal. Blokir rilis untuk kebocoran profil, salah nilai, hilangnya progres, kegagalan persetujuan atau jalur utama yang tak dapat diakses. Catat risiko tersisa dan keputusan PO di [status](../management/PROGRESS.md).

## Phase 02 · Suite studio dan gambar pembanding

1. Jalankan setup Phase 01 dan pastikan server lokal aktif. `npm run test:frontend` memeriksa render, state, pilihan, label, tema, HUD, statistik, hadiah, reduced motion serta cleanup GSAP. `npm test` juga menjalankan PHP, GET diagnostik nyata dan seluruh Playwright nonvisual. Bila DB luar tidak dapat dihubungi, tetap jalankan `npm --prefix frontend run e2e -- studio.spec.ts zoom.spec.ts` serta `npm run test:production` secara terpisah dan catat hasil DB apa adanya.
2. [Playwright](../../frontend/tests/studio.spec.ts) menguji aksi, overlay, keyboard, sentuhan emulasi, fullscreen, pergantian demo, pembatalan, fallback dan [axe](https://playwright.dev/docs/accessibility-testing). Matriks 1920 × 1080, 1440 × 900, 1366 × 768, 1024 × 768, 768 × 1024, 390 × 844 dan 844 × 390 berlaku untuk showcase dan komposisi. Uji zoom memakai profil Chrome kosong sementara melalui kontrol zoom bawaan. Tidak mengubah profil utama.
3. `npm run test:visual` menjalankan [21 skenario](../../frontend/tests/studio.visual.ts) dengan [27 PNG](../../frontend/tests/visual). Tujuh layar studio, sembilan potongan komponen, satu drawer dengan blur stabil dan sepuluh komposisi. Data sintetis tetap, font lokal siap, DPR 1, reduced motion dan animasi dibekukan. Satu pengujian khusus menunggu blur penuh stabil dan menyamakan hardwareConcurrency. Bandingkan di Chrome dan OS yang sama. Ambang warna 0,12 dan maksimum 0,1% piksel berbeda per gambar. Periksa juga hasil visual manual, khususnya teks, bentuk fokus dan crop.
4. [Konfigurasi visual](../../frontend/playwright.visual.config.ts) mematikan penulisan otomatis. Saat menambah kasus baru, `npm --prefix frontend run visual -- --update-snapshots=missing` hanya membuat referensi yang belum ada. Tinjau PNG. Untuk perubahan sengaja periksa expected, actual dan diff di test-results, jelaskan alasan, batasi pembaruan ke nama tes terkait setelah review dan ulangi suite tanpa flag. Jangan mengubah ambang atau baseline untuk menutupi regresi. Lihat [dokumentasi pembanding](https://playwright.dev/docs/test-snapshots).
5. Ukur animasi terpisah lewat `npm run benchmark:studio`. Perubahan token, kontrol, jarak, ikon, tipografi atau motion harus menyinkronkan showcase, katalog, pengujian dan hasil yang terdampak.

## Suite karakter

Jalankan `npm run test:assets` sebelum menguji checkout bersih. Tes integrasi membaca GLB aktual dari disk, menguji pembatalan, rekonstruksi, kepemilikan bersama, morph, pemulihan klip, 414 kombinasi, 624 sampel sol dan 1.248 sampel posisi tongkat di empat bentuk tubuh. `npm --prefix frontend run e2e -- lumi.spec.ts` membutuhkan server DEV lokal. Cakupan mencakup tujuh ukuran, kontrol sentuh, keyboard, kegagalan GLB, tanpa WebGL, kualitas, dua aktor, pemuatan pratinjau varian, pelepasan cache, pulau dan film. Gunakan `npm run test:visual` untuk pembandingan tanpa memperbarui acuan. Uji gambar memakai gerak dikurangi. Tinjau waktu nyata secara terpisah. Ukur `npm run benchmark:lumi` tanpa menjalankan beban lain. Lihat [laporan](../management/PHASE_04_REPORT.md).

## Beranda Phase 05

Jalankan `npm run test:frontend` dan, saat server aktif, `npm --prefix frontend run e2e -- landing.spec.ts` serta `npm --prefix frontend run visual -- landing.visual.ts`. Bandingkan referensi PNG pada DPR 1, gerak terbatas dan kualitas tetap. Pastikan font dan gambar sudah selesai didekode. Periksa perubahan sebelum mengganti acuan. Ulangi seluruh suite setelah mengubah engine bersama.

Uji mencakup penundaan katalog, GLB rusak, WebGL mati, hilang konteks, penyimpanan terblokir, bahasa, sentuhan, fokus, mode diam dan navigasi kembali. Gunakan `npm run build`, `npm run test:production` dan `npm run benchmark:landing` dengan port lokal 4197 kosong. Simpan hasil pengukuran lokal di `.local/phase05`. Lihat [laporan penerimaan](../management/PHASE_05_REPORT.md).

## Identitas Phase 06

Jalankan `npm run test:backend` pada PHP 8.4. [Tes identitas](../../backend/tests/unit/IdentityTest.php) menggunakan SQLite memori, provider dan email terisolasi, JWT bertanda tangan sintetis, waktu kedaluwarsa, CSRF, Origin, pembatasan, kegagalan koneksi, penautan serta isolasi pemilik. Jalankan `npm run test:api` untuk layanan development dan proksi. Gunakan `npm run test:production` setelah build untuk memeriksa batas HTTP produksi.

Dengan kedua layanan aktif, jalankan `npm run test:e2e` dan `npm run test:visual`. [Kasus identitas](../../frontend/tests/identity.spec.ts) mencakup dialog nyata, keadaan jaringan sintetis, dua bahasa, keyboard, lebar 320–1440 px dan axe. Pemeriksaan otomatis biasa tidak mendaftarkan akun development.

Untuk uji penulisan berizin, gunakan akun sintetis unik dan penampung SMTP loopback. Uji pendaftaran tanpa SMTP, lalu ulangi dengan penampung. Buka tautan dalam profil sementara, uji verifikasi dan reset, cek penolakan sandi lama dan login baru sesudah proses PHP uji dimulai ulang. Coba dua sesi dan logout semua perangkat. Periksa agregat skema tanpa mencetak email, cookie, token atau hash. Jangan membersihkan data dengan operasi destruktif. Laporkan [bukti](../management/PHASE_06_REPORT.md) terpisah dari Google dan SMTP eksternal.
