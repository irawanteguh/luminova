# Luminova Learning Adventure

**Luminova** · *Little Minds, Infinite Wonders.*

Konsep **Magical Learning Universe** memadukan eksplorasi dan permainan dalam satu dunia 3D. Akar proyek lokal adalah `/opt/homebrew/var/www/luminova/`. Identitas publik ada di [config/brand.json](config/brand.json). Lihat [aturan penamaan](docs/architecture/TECHNICAL_ARCHITECTURE.md) dan [ekosistem](docs/architecture/PROJECT_BLUEPRINT.md).

Petualangan belajar 3D di browser untuk anak mulai usia 3 tahun bersama orang tua. Di satu peta, anak memilih dunia, mencoba tantangan dan melihat dampak tindakannya. Orang tua mengelola beberapa profil secara terpisah. Product Owner proyek ini adalah Teguh.

**Phase 05 · [Beranda Luminova](http://127.0.0.1:5173/).** Jalankan `npm run dev` dari root lalu buka halaman utama. Coba enam pulau, sapa Lumi, ubah gaya atau baca bagian orang tua. Tombol mulai dan masuk membuka informasi ketersediaan di `/masuk`. Halaman tidak memerlukan koneksi database. Lihat [storyboard](docs/design/LANDING_PAGE_DESIGN.md) dan [laporan pengujian](docs/management/PHASE_05_REPORT.md).

**Phase 04 · Lumi, khusus development.** Buka [Studio](http://127.0.0.1:5173/dev/character-studio), [Lab Animasi](http://127.0.0.1:5173/dev/character-animation), [Galeri](http://127.0.0.1:5173/dev/asset-gallery), [Sinematik](http://127.0.0.1:5173/dev/character-cinematic) dan [studi proporsi](http://127.0.0.1:5173/dev/character-studies). Jalankan `npm run test:assets` sebelum tes pertama, karena GLB dan gambar Blender dibuat lokal. Gunakan `npm run lumi -- validate` untuk memeriksa katalog dan `npm run benchmark:lumi` untuk pengukuran. [Cara membuat aset](docs/engine/ASSET_PIPELINE.md) dan [laporan, bukti serta batas](docs/management/PHASE_04_REPORT.md). Konfigurasi demo hanya di memori atau JSON lokal.

**Phase 03 · Mesin 3D.** [Playground 3D](http://127.0.0.1:5173/dev/3d-playground) dan [The First Spark](http://127.0.0.1:5173/dev/cinematic) menyediakan panggung, kamera, cahaya, audio, fisika dan animasi untuk integrasi.

**Phase 02 · Creative Studio.** [Sistem Desain](http://127.0.0.1:5173/dev/design-system) memuat 25 bagian awal dan satu bagian ikon karakter dari Phase 04. [Lab Gerak](http://127.0.0.1:5173/dev/motion) menyediakan 18 demonstrasi. [Komposisi](http://127.0.0.1:5173/dev/compositions) menyediakan 10 pratinjau berdata sintetis. Seluruhnya khusus DEV. Buka [katalog 86 komponen](docs/design/COMPONENT_LIBRARY.md), [panduan gerak](docs/design/MOTION_GUIDELINES.md) dan [laporan Phase 02](docs/management/PHASE_02_REPORT.md).

**Phase 01 · Fondasi teknis lokal.** [Buka diagnostik](http://127.0.0.1:5173/diagnostics) saat server berjalan. Halaman ini menggunakan API serta MariaDB nyata dan hanya ada di development. Belum ada login, gameplay, migration domain atau deployment. Baca [AGENTS.md](AGENTS.md) dan [status pekerjaan](docs/management/PROGRESS.md).

## Menjalankan di mesin yang sudah disiapkan

Jalankan perintah dari root proyek. Jika server sudah aktif, buka salah satu tautan studio atau diagnostik di atas. Setelah mengambil versi ini di mesin lain gunakan `npm --prefix frontend ci` agar lockfile Motion, GSAP dan axe terpasang. Untuk pemeriksaan penuh jalankan `npm run lint`, `npm run build`, `npm test`, `npm run test:production` dan `npm run test:visual`. Jalankan `npm run benchmark:studio` terpisah saat mesin tenang. Ikuti [strategi pengujian](docs/standards/TESTING_STRATEGY.md) untuk baseline.

```sh
npm run verify:env
npm run test:assets
npm run dev
```

Gunakan Ctrl+C di terminal server atau `npm run stop` dari terminal lain. Hanya proses yang dimulai script proyek yang dihentikan. Periksa [health](http://127.0.0.1:8080/api/v1/health) dan [status lokal](http://127.0.0.1:8080/api/v1/status). Vite meneruskan `/api/` pada origin frontend. Kedua server hanya mendengarkan loopback.

## Setup bersih

1. Siapkan Node 26 dan npm 11, Python 3.14, Blender 5.3.1, Google Chrome dan PHP 8.4 beserta ekstensi di [laporan](docs/management/PROGRESS.md). PHP 7.4 global tetap dipakai proyek legacy. Jangan menjalankan Composer, Spark atau PHPUnit melalui PHP default.
2. Pulihkan dependency dari lockfile. Root hanya mengorkestrasi proses dan tidak memerlukan instalasi paket tersendiri.

```sh
npm --prefix frontend ci
/opt/homebrew/opt/php@8.4/bin/php /opt/homebrew/bin/composer install --working-dir=backend --no-interaction --no-plugins --no-scripts
```

3. Bila belum ada, salin `backend/.env.example` ke `backend/.env` lalu atur izin `chmod 600 backend/.env`. Isi hostname, nama database, port 3306, username dan password yang diberikan PO hanya di sana. Jangan menimpa file lokal yang sudah ada. Gunakan DB development `luminova` yang disediakan. Konfigurasi Google tetap kosong. Jangan menjalankan migration maupun seeder.
4. `frontend/.env` opsional. Lihat `frontend/.env.example`. `VITE_API_BASE` hanya menerima `/api/v1`. Variabel berawalan VITE_ bersifat publik. Jangan memasukkan rahasia. Jika port bentrok, tentukan FRONTEND_PORT dan BACKEND_PORT berbeda di file frontend, selaraskan `app.baseURL` lokal backend dan restart. Script root memuat berkas ini untuk kedua proses. Jangan membuka server ke LAN.
5. Ikuti langkah menjalankan di atas. [Dokumentasi aset](asset-pipeline/README.md) menjelaskan glTF dan regenerasi.

Vite memakai sumber merek yang sama untuk UI, HTML dan `/manifest.webmanifest`. Ikon bintang yang ada masih sementara. Belum ada logo resmi, service worker atau cache offline. Setelah mengubah identitas atau token warna, restart server dan bangun ulang frontend. Sertakan `config/brand.json` bersama folder backend dan pipeline bila bekerja secara terpisah.

## Perintah dari root

| Perintah npm | Fungsi |
|---|---|
| `npm run dev:frontend` / `npm run dev:backend` | Jalankan satu layanan di terminal sendiri |
| `npm run dev` / `npm run stop` | Jalankan atau hentikan layanan proyek |
| `npm run verify:env` | Periksa runtime dan konfigurasi lokal tanpa mencetak rahasia |
| `npm run test:assets` | Buat dan validasi GLB uji secara headless |
| `npm run typecheck` / `npm run lint` / `npm run format` | TypeScript strict, ESLint + Prettier + PHP lint, atau format frontend |
| `npm run landing:assets` / `npm run landing:worlds` / `npm run landing:posters` | Buat ulang [aset beranda](docs/engine/ASSET_PIPELINE.md) hanya bila sumber visual berubah |
| `npm run benchmark:landing` | Ukur build produksi di Chrome lokal setelah `npm run build` |
| `npm run build` | Typecheck dan build frontend produksi tanpa diagnostik |
| `npm run test:frontend` / `npm run test:backend` | Vitest dan PHPUnit terisolasi tanpa koneksi ke database development |
| `npm run test:api` / `npm run test:e2e` | Uji HTTP nyata dan Playwright Chrome, perlu kedua server serta GLB |
| `npm test` | Jalankan unit, API lalu browser, perlu layanan aktif |
| `npm run test:production` | Setelah build, periksa bundle dan mode produksi pada port sementara di loopback |
| `npm run benchmark` | Setelah build dengan server aktif, ukur tiga sampel dan simpan JSON serta screenshot lokal |

## Pemecahan masalah

- **Port terpakai.** Cek apakah proyek sudah berjalan. Jangan mematikan service lain. Ubah port lokal sesuai langkah setup bila perlu.
- **DB tidak tersedia.** Pastikan jaringan menuju server tersedia, lingkungan development dipilih dan konfigurasi lokal sesuai. Health 200 tidak berarti DB tersambung. Status 503 bersifat generik agar rincian DB tetap privat.
- **GLB gagal dimuat.** Jalankan ulang uji aset lalu klik Muat ulang aset. Periksa dukungan WebGL2 dan akselerasi grafis. Klik Uji suara untuk membuka audio. Saat reduced motion sistem aktif, animasi berhenti dan sakelar mengikuti perangkat.
- **Chrome tidak ditemukan.** Suite menggunakan channel Chrome lokal. Pastikan browser tersedia. Uji mobile dalam suite memakai viewport simulasi.
- **Lockfile bermasalah.** Periksa runtime dan jaringan, lalu ulangi instalasi dari lock. Jangan gunakan force, matikan audit, atau mengubah PHP global.

## Mulai membaca

1. Baca [visi dan batas MVP](docs/architecture/PROJECT_BLUEPRINT.md) serta [rencana per fase](docs/management/ROADMAP.md).
2. Telusuri satu contoh dari [Color Kingdom](docs/game/WORLD_DESIGN.md) ke [aturan progres](docs/game/STAGE_PROGRESSION.md), [kontrak API](docs/architecture/API_SPECIFICATION.md) dan [penyimpanan](docs/architecture/DATABASE_SCHEMA.md).
3. Periksa [keputusan](docs/management/DECISION_LOG.md) dan [riwayat perubahan](docs/management/CHANGELOG.md) sebelum mengusulkan perubahan lintas modul.

## Peta spesifikasi

| Bidang | Acuan utama |
|---|---|
| Sistem | [Modul, runtime dan kompatibilitas](docs/architecture/TECHNICAL_ARCHITECTURE.md) · [Skema](docs/architecture/DATABASE_SCHEMA.md) · [REST](docs/architecture/API_SPECIFICATION.md) |
| Pengalaman | [Arah visual](docs/design/ART_DIRECTION.md) · [Token](docs/design/MASTER_DESIGN_SYSTEM.md) · [Alur UI](docs/design/UI_UX_GUIDELINES.md) · [Komponen](docs/design/COMPONENT_LIBRARY.md) · [Gerak](docs/design/MOTION_GUIDELINES.md) |
| Runtime 3D | [Renderer](docs/engine/RENDERING_ENGINE.md) · [Cahaya](docs/engine/LIGHTING_RENDERING.md) · [Animasi](docs/engine/ANIMATION_ENGINE.md) · [Audio](docs/engine/AUDIO_SYSTEM.md) |
| Produksi 3D | [Karakter](docs/engine/CHARACTER_SYSTEM.md) · [Pipeline aset](docs/engine/ASSET_PIPELINE.md) |
| Permainan | [Gameplay](docs/game/GAME_DESIGN.md) · [Enam dunia](docs/game/WORLD_DESIGN.md) · [Kurikulum](docs/game/LEARNING_CURRICULUM.md) · [Progres](docs/game/STAGE_PROGRESSION.md) · [Hadiah](docs/game/GAMIFICATION.md) |
| Kualitas | [Kode](docs/standards/CODING_STANDARDS.md) · [Performa](docs/standards/PERFORMANCE_BUDGET.md) · [Privasi dan keamanan](docs/standards/SECURITY_PRIVACY.md) · [Aksesibilitas](docs/standards/ACCESSIBILITY.md) · [Pengujian](docs/standards/TESTING_STRATEGY.md) |

## Status rancangan

Bagian implementasi Phase 01 dan Phase 02 dalam dokumen pemilik menjelaskan implementasi aktual. Materi pendidikan, contoh stage dan fitur lanjutan tetap usulan. Jangan memasukkan informasi akun atau rahasia ke dokumentasi, contoh uji maupun Git.
