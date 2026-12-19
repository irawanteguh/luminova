# Luminova · Serah terima proyek

**Phase 10 · IN REVIEW · READY WITH LIMITATIONS**

19 Desember 2026 · [Progres 16 fase](PROGRESS.md#progres-pengembangan-per-fase) · [Laporan 06](PHASE_06_REPORT.md) · [Panduan autentikasi](../architecture/AUTHENTICATION_SYSTEM.md) · [Aturan](../../AGENTS.md). Lanjutkan dari bagian 29–30 setelah izin PO.

## 1. Ringkasan eksekutif

Beranda publik tetap tersedia tanpa akun. Pendaftaran email, login, pengelolaan sesi, verifikasi dan pemulihan akun orang tua sudah diuji dengan MariaDB. Google tersedia dalam kode. OAuth nyata dan pengantaran email eksternal belum diuji. Data anak tetap terkunci.

## 2. Identitas proyek

- **Luminova Learning Adventure** · *Little Minds, Infinite Wonders.* · Product Owner (PO) **Teguh**.
- Game edukasi 3D berbasis web untuk anak mulai usia 3 tahun bersama orang tua. Tema **Magical 3D Adventure — Playful, Immersive & Cinematic** dalam *Magical Learning Universe*.
- Root fisik dan Git di mesin acuan `/opt/homebrew/var/www/luminova/`. Database `luminova`. [Konfigurasi merek](../../config/brand.json) mengatur identitas publik. Ikon bintang masih sementara.

## 3. Visi produk

Anak menjelajah satu peta, memilih aktivitas, mendapat bantuan dan melihat hasil usahanya. Orang tua mengelola profil dan privasi setiap anak. [Blueprint](../architecture/PROJECT_BLUEPRINT.md) mengusulkan pembuktian pertama di Kebun Lentera, Color Kingdom, pada akhir Phase 10. Teguh menyetujui uji lokal satu permainan sintetis melalui D38.

Aturan rujukan meliputi [alur bermain](../game/GAME_DESIGN.md), [enam dunia](../game/WORLD_DESIGN.md), [kurikulum](../game/LEARNING_CURRICULUM.md), [progres](../game/STAGE_PROGRESSION.md) dan [hadiah](../game/GAMIFICATION.md). Stage dirancang sebagai data. Server kelak memvalidasi akses, hasil, progres dan hadiah. Animasi keberhasilan di demo belum mencatat hasil belajar.

## 4. Prinsip pengembangan

**One Project. Shared Knowledge. Continuous Development.** Repositori dan dokumentasinya adalah sumber kebenaran. Catat keputusan dengan alasan dan bukti agar pekerjaan dapat berpindah tangan tanpa riwayat percakapan, akun atau alat AI tertentu.

**One Game. One Universe. One Design Language.** Pertahankan sistem desain, renderer, mesin animasi dan sistem karakter bersama. Perubahan mendasar dan pembukaan fase memerlukan keputusan PO. Ikuti [standar kode](../standards/CODING_STANDARDS.md), gunakan istilah domain Inggris, JSON camelCase, SQL snake_case, ID publik opaque dan waktu UTC.

## 5. Status pengembangan saat ini

Baca tabel ini bersama [roadmap dan kriteria penerimaan](ROADMAP.md). Ketersediaan implementasi, hasil uji lokal dan persetujuan PO dicatat terpisah.

| Tahap | Kondisi yang dapat dibuktikan |
|---|---|
| 00 · Blueprint dan tata kelola | Selesai untuk lingkup dokumen. Arsip [PROGRESS](PROGRESS.md) memuat audit awal. |
| 01 · Inisialisasi | Selesai untuk fondasi teknis lokal. SPA, API, konfigurasi dan diagnostik tersedia. Lihat insiden koneksi di bagian 22. |
| 02 · Desain dan gerak | Selesai untuk lingkup lokal. [Laporan 02](PHASE_02_REPORT.md) dan regresi studio tersedia. |
| 03 · Rendering dan animasi | Playground dan sinematik berjalan. Belum ditemukan bukti penutupan fase secara menyeluruh. |
| 04 · Karakter dan pipeline | [Studio dan aset Lumi](PHASE_04_REPORT.md) terimplementasi untuk DEV. Penerimaan seni, deformasi dan anggaran perangkat belum lengkap. |
| QA 01 · Integrasi dan browser | Bukti pengujian lintas fase ada di laporan dan bagian 22. Tidak ditemukan laporan penerimaan mandiri bernama QA 01. Urutan roadmap tetap. |
| 05 · Beranda sinematik | [Implementasi lokal dan laporan 05](PHASE_05_REPORT.md) tersedia. Penerimaan akhir masih terbuka. |
| 06 · Akun orang tua | Dua metode masuk. Email dan sesi terbukti di MariaDB. Google teruji secara sintetis. Tinjauan PO masih terbuka. |
| 07 · Profil anak | Migrasi aditif diterapkan. Rute dan UI keluarga tersedia, dengan akses nyata dikunci oleh D10. [Laporan 07](PHASE_07_REPORT.md). |
| 08 · Pembuat karakter 3D | Editor Lumi dan API avatar terhubung ke guard Phase 07. [Laporan](PHASE_08_REPORT.md). |
| 09 · Peta petualangan | Enam dunia, portal Color Kingdom dan pratinjau Kebun Lentera. [Laporan](PHASE_09_REPORT.md). |
| 10–15 | Masih direncanakan. |

## 6. Fase terakhir yang selesai

**Phase 02**, 16 Desember 2026, adalah fase terakhir yang secara eksplisit dicatat selesai untuk lingkup lokal di [PROGRESS](PROGRESS.md). Implementasi Phase 03–05 sudah ada. Jangan membangunnya ulang atau menganggap persetujuan memulai fase sebagai penerimaan seluruh hasilnya.

## 7. Fase aktif

**Phase 10 · Kebun Lentera.** [Permainan sintetis](http://127.0.0.1:5173/dev/adventure?world=color-kingdom&stage=kebun-lentera&play=color) memakai API lokal dan berkas SQLite terpisah. Lihat [laporan dan batas bukti](PHASE_10_REPORT.md) untuk status terkini. Catatan sebelumnya bersifat historis.

**Phase 09 · Adventure World.** Teguh membuka peta lokal dan pengujian sintetis. D10 tetap mengunci akses nyata. [Laporan](PHASE_09_REPORT.md).

## 8. Milestone saat ini

**Tinjauan hasil lokal.** Verifikasi akun persisten lulus. Google dan SMTP eksternal masih memerlukan konfigurasi serta pengujian terkontrol. Tinjauan beranda pada butir 37–43 [laporan 05](PHASE_05_REPORT.md) tetap terpisah.

## 9. Pekerjaan terakhir yang selesai

- **Phase 06.** Pendaftaran tanpa Google atau SMTP, login ulang, verifikasi email, pemulihan, rotasi serta pencabutan sesi dan pemeriksaan akses keluarga. [Laporan](PHASE_06_REPORT.md) membedakan pengujian database, SMTP lokal, browser serta provider sintetis.

- **Produk.** Beranda, paket publik, pengujian, 12 gambar acuan beranda dan laporan tercakup dalam `6a2f2fc`. Rujuk [storyboard](../design/LANDING_PAGE_DESIGN.md) dan [gambar acuan](../../frontend/tests/visual/landing-hero.png).
- **Tata kelola.** [SOP sesi](../standards/PROJECT_CONTINUITY.md), [panduan kontribusi](../../CONTRIBUTING.md) dan pemeriksaan dokumen tersedia.

## 10. Pekerjaan yang belum selesai

Perlu uji akun Google berizin pada HTTPS dan pengiriman eksternal, peninjauan kebijakan serta keputusan wali. Kinerja beranda, clipping Lumi dan perangkat acuan tetap mengikuti [laporan 05](PHASE_05_REPORT.md). Jangan menjalankan ulang migrasi pada database yang sudah digunakan.

## 11. Fitur tersedia dan teruji lokal

- Beranda tujuh bagian, intro yang dapat dilewati, tombol aktif saat memuat, sapaan Lumi, enam pulau, pilihan gaya sementara, informasi keluarga, gerbang, ID/EN dan navigasi keyboard atau sentuh.
- Mode grafis, jeda, suara opsional, pengurangan gerak, poster jika WebGL gagal, pemulihan aset serta pelepasan sumber daya.
- Katalog desain, lab gerak, komposisi sintetis, playground, sinematik dan studio karakter. Bagian 21–22 menjelaskan batas pemeriksaan.

## 12. Fitur parsial dan pengganti sementara

[Dialog masuk](../../frontend/src/features/landing/ParentSignIn.tsx) mendukung bahasa Indonesia dan Inggris. Google ditandai tidak tersedia jika belum dikonfigurasi. Persetujuan akun belum memberi hak keluarga. Profil, permainan, hadiah dan dashboard masih pratinjau.

## 13. Pekerjaan tertunda sesuai roadmap

| Phase | Pekerjaan yang masih tertunda |
|---|---|
| 06 | Tinjauan PO, pengantaran SMTP eksternal, Google melalui HTTPS dan keputusan mekanisme wali |
| 07 | Beberapa profil anak dengan isolasi keluarga |
| 08 | Pembuat karakter 3D yang terhubung ke profil |
| 09 | Adventure World yang dapat dimainkan |
| 10 | Mesin belajar dan stage, pembuktian alur lengkap |
| 11 | Enam dunia edukasi dengan aktivitas nyata |
| 12 | Hadiah dan gamifikasi dengan validasi server |
| 13 | Rumah virtual dan hewan peliharaan |
| 14 | Dashboard orang tua dan analitik belajar |
| 15 | Pengujian rilis dan deployment produksi dengan izin terpisah |

## 14. Ringkasan arsitektur

- [Arsitektur](../architecture/TECHNICAL_ARCHITECTURE.md) dan [skrip root](../../package.json) menghubungkan SPA React 19, TypeScript strict, Vite 8, React Router 8, Zustand, Tailwind 4 dan API REST CodeIgniter 4.7.7. [Router](../../frontend/src/app/App.tsx) memisahkan alat DEV dari rute publik. [Plugin merek](../../frontend/brandPlugin.ts) membaca identitas bersama.
- Di [fitur beranda](../../frontend/src/features/landing/), `LandingPage.tsx` mengoordinasikan pengalaman, `Navigation.tsx` dan `Chapters.tsx` memegang antarmuka, `Theatre.tsx` serta `Scene.tsx` mengatur panggung. Tinjau `copy.ts` untuk teks, `story.ts` dan `stage.ts` untuk urutan dan penempatan.
- [Panduan privasi](../standards/SECURITY_PRIVACY.md) mengharuskan kontrol orang tua, persetujuan dan verifikasi kepemilikan di server sebelum memakai data anak. Gunakan data sintetis. Jangan memasukkan identitas anak, token atau metadata jaringan privat ke Git, log maupun variabel publik Vite.

## 15. Lingkungan pengembangan

Mesin pemeriksaan menggunakan Node 26.13.1, npm 11.20.0, PHP 8.4.26 dengan mysqlnd, Composer 2.10.3, Python 3.14.7, Blender 5.3.1 dan Chrome 159.0.8154.112. Gunakan `/opt/homebrew/opt/php@8.4/bin/php` untuk Composer, Spark dan PHPUnit pada mesin ini. Biarkan PHP 7.4 legacy dan konfigurasi global tetap utuh.

Kedua layanan loopback sudah berjalan saat audit. Untuk salinan baru, ikuti [setup dan pemulihan dari lockfile](../../README.md). Siapkan akses development dari PO di luar Git. Jangan menimpa lingkungan yang sudah ada. Tidak diperlukan inisialisasi ulang.

## 16. Sistem desain dan identitas visual

[Token CSS](../../frontend/src/design/tokens.css) menjadi acuan warna, tipografi, jarak dan radius. Fredoka untuk judul dan Nunito untuk isi, keduanya lokal. Palet utama memakai magic `#7464E8`, sky `#62B8F5`, mint `#54C9A5`, sun `#FFD166`, coral `#FF8585`, peach `#FFA76C`, cream `#FFF9F0`, cloud `#F2F0FA`, white `#FFFFFF` dan midnight `#29334D`.

Gunakan [86 komponen](../design/COMPONENT_LIBRARY.md) di [pustaka UI](../../frontend/src/components/ui/) dan [sistem desain](../design/MASTER_DESIGN_SYSTEM.md). Studio memuat 26 bagian, 18 contoh gerak dan 10 komposisi. Pertahankan [arah seni](../design/ART_DIRECTION.md), [pola interaksi](../design/UI_UX_GUIDELINES.md) dan [aksesibilitas](../standards/ACCESSIBILITY.md). Sediakan fokus terlihat, sentuhan, alternatif selain warna dan suara, serta kontrol yang tetap berfungsi tanpa animasi.

## 17. Mesin rendering dan animasi

- [Renderer](../engine/RENDERING_ENGINE.md) menggunakan Three.js r187 dan React Three Fiber 9. [StageCanvas](../../frontend/src/engine/rendering/StageCanvas.tsx) mengelola konteks WebGL. [Profil](../../frontend/src/engine/rendering/profiles.ts) mengatur kualitas dan resolusi. Rapier dipakai untuk eksperimen fisika. Satu panggung beranda dipindahkan di antara tiga posisi agar beban GPU terkendali.
- [Director](../../frontend/src/engine/camera/Director.ts) mengatur kamera dan komposisi. [Rig cahaya](../../frontend/src/engine/lighting/rig.ts) dan [shader](../../frontend/src/engine/shaders/magic.ts) mengikuti [panduan pencahayaan](../engine/LIGHTING_RENDERING.md).
- [Animator](../../frontend/src/engine/animation/Animator.ts) menangani klip karakter. Gunakan [kontrak animasi](../engine/ANIMATION_ENGINE.md) dan [panduan gerak](../design/MOTION_GUIDELINES.md). Motion untuk UI deklaratif, GSAP untuk urutan terkontrol. Satu pemilik per properti. Hormati jeda, lewati, tab tersembunyi, gerak terbatas dan pelepasan sumber daya.
- [Audio](../engine/AUDIO_SYSTEM.md) berawal senyap di beranda dan menunggu gestur pengguna. [Audio spasial](../../frontend/src/engine/audio/Spatial.ts) tersedia di mesin. Pertahankan petunjuk visual saat suara mati.
- [Target awal](../standards/PERFORMANCE_BUDGET.md) mencakup UI p75 di bawah 3 detik pada simulasi N1, 60 FPS desktop dan minimal 30 FPS pada perangkat seluler yang didukung. Bedakan target dari pengukuran lokal di bagian 26.

## 18. Karakter dan pipeline aset

[Kontrak Lumi](../engine/CHARACTER_SYSTEM.md) memakai rig `hero-v1`, 22 tulang, 20 modul, 28 morph dan 13 klip di studio. Orbit menjadi basis teknis. Empat proporsi berbagi rig, pakaian utuh dan tiga tingkat detail (LOD). [Runtime](../../frontend/src/engine/character/) memisahkan konfigurasi dan kompatibilitas, pemuatan aset, perakitan aktor serta ekspresi wajah. Pertahankan socket, bobot, pose netral dan pemeriksaan clipping.

[Generator Blender](../../asset-pipeline/scripts/lumi/) menghasilkan GLB, pratinjau, katalog dan manifest sesuai [pipeline](../engine/ASSET_PIPELINE.md). [Generator beranda](../../asset-pipeline/scripts/landing.py) dan [diorama](../../asset-pipeline/scripts/landmarks.py) terpisah dari ekspor studio. [Paket publik](../../frontend/public/adventure/) di Git berisi 55 berkas, yaitu 38 GLB (12 modul × 3 LOD dan 2 bersama), 15 WebP, 1 JPEG dan `cast.json`. Klip publik dibatasi pada Idle, Wave, Thinking, Outfit dan Cheer. Pertahankan pemeriksaan ukuran, hash dan lisensi.

## 19. Database dan API

[Migrasi identitas](../../backend/app/Database/Migrations/2026-12-19-000001_CreateParentIdentity.php) telah diterapkan pada `luminova` development yang semula kosong. Terdapat 8 tabel aplikasi dan satu riwayat migrasi, 7 FK aktif ke `parents`, InnoDB dan utf8mb4. Pengujian otomatis menggunakan data sintetis. Pengguna juga mengonfirmasi login manual. Pemeriksaan baca-saja mengonfirmasi sesi terbatas dan email terverifikasi. [Skema](../architecture/DATABASE_SCHEMA.md) · [Kontrak REST](../architecture/API_SPECIFICATION.md) · [Rute CI4](../../backend/app/Config/Routes.php).

## 20. Perintah pengembangan

Dari root, periksa dulu apakah layanan sudah aktif. Lihat [skrip dan setup](../../README.md) serta [strategi uji](../standards/TESTING_STRATEGY.md).

| Tujuan | Perintah atau prasyarat |
|---|---|
| Cek lokal dan jalankan | `npm run verify:env` lalu `npm run dev` bila perlu. Hentikan hanya layanan yang Anda mulai dengan Ctrl+C atau `npm run stop`. |
| Kualitas dan build | `npm run lint`, `npm run typecheck`, `npm run build` lalu `npm run test:production`. Build juga memeriksa tipe. |
| Uji terisolasi | `npm run test:frontend` dan `npm run test:backend`. PHPUnit memakai SQLite dalam memori. |
| Integrasi | `npm run test:api` lalu `npm run test:e2e` dan `npm run test:visual` dengan kedua layanan aktif dan aset DEV tersedia. `npm test` berhenti jika salah satu kelompok gagal. Visual dijalankan terpisah. |
| Ulang diagnostik saja | `npm --prefix frontend run e2e -- tests/diagnostics.spec.ts` |
| Aset | `npm run test:assets` membuat ulang aset studio. `npm run lumi -- validate` menulis ulang hasil validasi dan manifest. Gunakan hanya saat diperlukan, hindari menimpa pekerjaan yang sedang berlangsung. |
| Pengukuran | Setelah build, `npm run benchmark:landing` pada mesin tenang. Gunakan `npm run benchmark:studio` dan `npm run benchmark:lumi` untuk alat DEV sesuai panduan. |

## 21. URL aktual yang diperiksa

Chrome membuka 14 alamat berikut di server development dengan respons dokumen HTTP 200. Rute DEV tidak dikemas sebagai alat publik. Respons dokumen tidak menjamin semua permintaan data berhasil.

| Area | Alamat lokal |
|---|---|
| Publik | [Beranda](http://127.0.0.1:5173/) · [Akun orang tua](http://127.0.0.1:5173/masuk) · [Ruang keluarga](http://127.0.0.1:5173/keluarga) |
| Fondasi | [Diagnostik](http://127.0.0.1:5173/diagnostics) |
| Creative Studio | [Indeks](http://127.0.0.1:5173/dev) mengarah ke [Sistem Desain](http://127.0.0.1:5173/dev/design-system) · [Lab Gerak](http://127.0.0.1:5173/dev/motion) · [Komposisi](http://127.0.0.1:5173/dev/compositions) |
| Mesin | [Playground](http://127.0.0.1:5173/dev/3d-playground) · [The First Spark](http://127.0.0.1:5173/dev/cinematic) |
| Lumi | [Studio](http://127.0.0.1:5173/dev/character-studio) · [Animasi](http://127.0.0.1:5173/dev/character-animation) · [Galeri](http://127.0.0.1:5173/dev/asset-gallery) · [Sinematik](http://127.0.0.1:5173/dev/character-cinematic) · [Studi proporsi](http://127.0.0.1:5173/dev/character-studies) |

**Luminova Lab.** [Router](../../frontend/src/app/App.tsx) dan [Studio](../../frontend/src/studio/Studio.tsx) memetakan alat-alat di atas. Tidak ditemukan aplikasi atau rute tersendiri bernama Luminova Lab. Gunakan alamat yang teruji tersebut.

Uji HTTP terpisah menjangkau [health CI4](http://127.0.0.1:8080/api/v1/health), [status CI4](http://127.0.0.1:8080/api/v1/status), [health melalui Vite](http://127.0.0.1:5173/api/v1/health) dan [status melalui Vite](http://127.0.0.1:5173/api/v1/status).

## 22. Hasil pengujian aktual

**19 Desember · Phase 09.** Peta enam pulau, portal dan pratinjau lulus pengujian sintetis. Jalur lokal berada di [peta demo](http://127.0.0.1:5173/dev/adventure). [Bukti](PHASE_09_REPORT.md).

**19 Desember · Phase 08.** Creator dan penyimpanan sintetis teruji. Migrasi MariaDB menunggu izin. [Laporan, tangkapan layar dan performa](PHASE_08_REPORT.md).

**19 Desember · Phase 07.** Uji E02, E03, E07 sintetis dan empat skenario keluarga di Chrome. Lihat [hasil regresi dan batas](PHASE_07_REPORT.md#pengujian).

**19 Desember · Phase 06.** Lulus verifikasi lingkungan, lint, tipe, build, Vitest 52/52, PHPUnit 27/27 (347 asersi), API 8/8, browser 34/34, visual 28/28, produksi 4/4 dan dokumentasi 5/5. [Bukti lengkap](PHASE_06_REPORT.md) meliputi login setelah mulai ulang PHP dan tiga pesan di SMTP lokal. Google nyata serta SMTP eksternal belum diuji. Hasil di bawah adalah arsip.

**Arsip uji awal 19 Desember · Phase 06.** Lulus lint, typecheck, build, Vitest 52/52, PHPUnit 21/21 (273 asersi, juga dalam urutan acak), API lokal 8/8, produksi 4/4 dan Chrome 32/32. Visual 26/28 karena dua timeout, lalu 28/28 tanpa perubahan acuan. Pemeriksaan dokumen 1/5 sejak sebelum implementasi karena materi tata kelola dan templat belum tersedia. Seluruh tautan lokal lulus. [Rincian dan langkah ulang](PHASE_06_REPORT.md). Login Google nyata dan skema MariaDB belum diuji.

**Arsip.** Pengujian ulang 18 Desember 2026 pada basis `6a2f2fc`. Keluaran sementara, salinan aset dan build audit disimpan terpisah di `.local/`. Kelompok uji dijalankan sendiri-sendiri agar kegagalan integrasi tidak menghentikan pemeriksaan lain.

| Pemeriksaan | Hasil |
|---|---|
| Lingkungan dan lint | Lulus. ESLint, Prettier dan lint 65 berkas PHP lulus. |
| TypeScript dan build produksi | Lulus. Hasil build di direktori terpisah identik dengan `frontend/dist` yang diuji. Dua peringatan ukuran di bagian 26. |
| [Produksi](../../tests/production.test.mjs) | 4/4 lulus, termasuk pemisahan alat DEV dan integritas paket publik. |
| Unit | Vitest 52/52 dalam 12 berkas. PHPUnit 5/5 dengan 23 asersi. |
| [API](../../tests/api.test.mjs) | Awal 4/6. Dua status mengembalikan 503. Uji ulang 6/6 lulus, termasuk koneksi baca-saja langsung melalui API dan lewat proksi. |
| [Browser](../../frontend/tests/) | Awal 24/29. Lima kasus [diagnostik](../../frontend/tests/diagnostics.spec.ts) berhenti pada prasyarat koneksi. Uji ulang diagnostik 5/5 lulus. Regresi lengkap setelah itu lulus 29/29, termasuk 7 skenario beranda. |
| [Regresi visual](../../frontend/tests/visual/) | 28/28 lulus di Chrome, tanpa memperbarui gambar acuan. Ada 57 PNG terlacak. |
| Aset dan interaksi | Validator dijalankan pada salinan ekspor Lumi. 20 modul tanpa galat atau peringatan, manifest dan hasil identik dengan aslinya. Chrome memuat GLB, posisi klip Melayang berubah, jeda dan lanjut berfungsi di playground dan sinematik. |

**Urutan insiden.** Health tetap 200 di kedua port. Pada percobaan awal, diagnostik hanya menemukan satu dari dua indikator “Terhubung”. Koneksi MySQLi terpisah gagal dengan kode 2002. Percobaan berikutnya berhasil tanpa perubahan kode atau konfigurasi. Penyebab belum diketahui. Jangan menyimpulkan gangguan berasal dari kredensial atau jaringan tanpa pemeriksaan tambahan.

Tidak ada regenerasi penuh Blender, pembaruan acuan, pengukuran ulang Lighthouse, pengujian perangkat fisik atau deployment pada checkpoint ini. Rekaman dan JSON historis di `.local/phase05/` bersifat lokal. Gunakan laporan, skrip dan PNG di Git untuk reproduksi lintas mesin.

## 23. Git dan kondisi workspace

- Branch `main`, HEAD `6a2f2fc001d8d921dfcbcb6f3e996c95665fc711`, pesan `update`, 18 Desember 2026 pukul 14.30 WIB. Snapshot ini memuat beranda Phase 05. Sebelumnya `e7c6f69` memuat mesin dan Lumi, serta `0eb60c2` fondasi hingga laporan Phase 02.
- Cabang dan revisi tidak berubah sejak awal pekerjaan. Perubahan lokal tata kelola dan implementasi awal Phase 06 sudah ada sebelum perluasan email. Ada 29 berkas diubah dan 26 berkas baru. Tidak ada staging, commit atau push.
- Pertahankan `frontend/package-lock.json`, `backend/composer.lock`, kedua `.env.example`, generator, paket publik dan PNG acuan dalam Git. [Aturan pengabaian](../../.gitignore) mencakup konfigurasi privat, `.local/`, dependency, build, log, hasil tes, ekspor dan preview Blender. Pertahankan pemisahan ini.
- Pemeriksaan nama berkas dan pola kunci privat, token, URL dengan kredensial dan penetapan rahasia pada teks workspace yang akan dilacak tidak menemukan indikasi. Pemeriksaan berbasis pola tidak menjamin seluruh riwayat Git atau berkas biner bebas rahasia.

## 24. Berkas yang berubah

[Inventaris Phase 06](PHASE_06_REPORT.md#inventaris-workspace) mencakup seluruh perubahan workspace termasuk pekerjaan sebelumnya. Periksa berkas yang belum dilacak sebelum serah terima ke komputer lain.

**Arsip 18 Desember.** Tujuh berkas berikut sudah berubah sebelum Phase 06. Saat memulai Phase 06, `package.json` dan `tests/documentation.test.mjs` juga telah berubah dan tetap dipertahankan.

| Status Git | Berkas | Tujuan |
|---|---|---|
| M | [AGENTS.md](../../AGENTS.md) | Aturan kontinuitas dan penghentian sesi |
| M | [README.md](../../README.md) | Titik masuk dan petunjuk menjalankan aplikasi |
| ?? | [docs/management/HANDOVER.md](HANDOVER.md) | Dokumen baru ini, belum dilacak |
| M | [docs/management/PROGRESS.md](PROGRESS.md) | Status kini dan batas catatan historis |
| M | [docs/management/ROADMAP.md](ROADMAP.md) | Tautan ke bukti saja, tabel tetap |
| M | [docs/management/DECISION_LOG.md](DECISION_LOG.md) | Mandat kontinuitas D30 |
| M | [docs/management/CHANGELOG.md](CHANGELOG.md) | Riwayat checkpoint |

Belum ada staging, commit atau push untuk checkpoint. Berkas baru belum terlihat dalam `git diff` biasa. Sampai disertakan dalam commit, dokumentasi ini hanya tersedia di workspace tersebut. Usulan pesan commit setelah disetujui adalah `Document Luminova handover checkpoint`.

## 25. Keputusan teknis

[Log keputusan](DECISION_LOG.md) menyimpan identitas D17–D19, desain dan gerak D21–D23, mesin dan Lumi D24–D26, beranda D27–D29, kontinuitas D30 dan D33, serta identitas orang tua D31, D32 dan D34. D34 memperluas login Google menjadi dua metode mandiri dengan satu pemilik.

## 26. Masalah yang diketahui dan utang teknis

- **Pemuatan seluler.** Dalam [pengukuran Phase 05](PHASE_05_REPORT.md), median LCP Lighthouse seluler adalah 2,653 detik. Hanya 1 dari 3 percobaan mencapai target 2,5 detik. Satu tugas sekitar 7,26 detik belum terjelaskan. Belum ada INP lapangan.
- **Batas bukti.** Simulasi N1 terpisah memberi UI 533 ms, LCP 584 ms dan frame pertama 2.296 ms. Sampel desktop 60,01 FPS dan emulasi ponsel 59,98 FPS pada Apple M1. Kondisi ini berbeda dari Lighthouse. Perangkat nyata, uji termal, memori jangka panjang, pembaca layar dan browser lain masih terbuka.
- **Ukuran dan kualitas.** Build ulang memperingatkan dua bagian JS 541,34 dan 545,39 kB setelah minifikasi. LOD rendah masih memperlihatkan tepi kasar. Sebagian rakitan berat melampaui anggaran awal. Validasi otomatis tidak membuktikan semua kombinasi busana, aksesori dan proporsi bebas clipping.
- **Keandalan.** Gangguan koneksi bagian 22 belum diketahui penyebabnya. Timeout historis tombol lewati pada perayaan studio tidak terulang saat audit. Pantau sebelum mengubah tes atau memperbarui acuan.

## 27. Penghambat

Tidak ada hambatan untuk uji akun email lokal. Kredensial OAuth dan SMTP belum dikonfigurasi. Akses keluarga menunggu D10. Sebelum rilis, tinjau hak minimum, TLS, versi MariaDB, pemulihan, retensi dan persetujuan materi hukum. Gangguan koneksi 2002 sempat berulang dan pulih saat dicoba kembali.

## 28. Persetujuan tertunda

- **Teguh** meninjau visual, naskah ID/EN, logo final, perangkat minimum, kompromi grafis dan lingkup MVP. Konfirmasikan status penerimaan Phase 03–05 serta bukti QA 01 bila ada di luar repositori.
- **PO bersama penanggung jawab terkait** meninjau D06–D11, termasuk lingkungan uji dan hak minimum, peningkatan MariaDB, persetujuan wali, retensi data, kurikulum dan validasi pendidikan. Sepakati domain, kebijakan privasi dan syarat penggunaan sebelum publikasi.
- **Izin terpisah** diperlukan untuk perubahan database aktif, penggunaan data nyata, pembukaan Phase 11, commit, push dan deployment. Persetujuan satu tindakan tidak membuka tindakan lainnya.

## 29. Rekomendasi langkah berikutnya

**Berhenti setelah Phase 10.** Tinjau [MVP](PHASE_10_REPORT.md). Periksa kembali akses MariaDB, skema dan izin migrasi terpisah 08 dan 10. Jangan menjalankan migrasi massal. Pertahankan D10 dan D11. Phase 11 memerlukan keputusan PO setelah tinjauan.

## 30. Petunjuk bagi kontributor berikutnya

1. Baca dokumen ini, [AGENTS](../../AGENTS.md), [PROGRESS](PROGRESS.md), [ROADMAP](ROADMAP.md) dan keputusan terkait. Periksa apakah ada instruksi PO yang lebih baru dan catat cakupannya.
2. Cocokkan `git rev-parse --show-toplevel`, `git status -sb`, `git log -1 --oneline`, `git diff`, `git diff --cached` dan berkas baru dengan bagian 23–24. Pertahankan pekerjaan pengguna. Periksa bagian yang berubah sebelum menyimpulkan status lama masih berlaku.
3. Untuk verifikasi yang diizinkan, ikuti bagian 20–22. Jika status kembali 503, periksa akses lingkungan development bersama pemiliknya, ulangi API dan diagnostik lalu regresi lengkap. Jangan membuat ulang DB atau mengubah konfigurasi global.
4. Lanjutkan hanya lingkup yang disetujui dari bagian 10 dan 29. Jangan mengganti empat sistem bersama, menduplikasi studio atau memperlakukan ilustrasi sebagai implementasi domain.
5. Setelah pekerjaan selesai, perbarui progres dan handover. Sebelum jeda, tulis bukti, uji gagal, berkas yang masih berubah, keputusan tertunda dan langkah lanjut. Sinkronkan spesifikasi, keputusan dan changelog jika relevan.

## 31. Pembaruan terakhir

19 Desember 2026 WIB · Dasar Phase 10 `main@cf0d52b` · **READY WITH LIMITATIONS**. Bukti dan perubahan masih di workspace. Kesiapan serah terima terpisah dari penerimaan rilis.
