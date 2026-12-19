# Luminova · Arsitektur teknis dan penilaian kompatibilitas

**Phase 01 · Terpasang lokal.** SPA dan REST modular menggunakan satu origin melalui proxy Vite pada loopback HTTP. HTTPS tetap menjadi syarat untuk sesi nyata. Belum ada deployment. [Panduan developer](../../README.md) dan [hasil verifikasi](../management/PROGRESS.md) memisahkan fondasi dari rencana jangka panjang.

## Identitas teknis Phase 01

[Konfigurasi publik](../../config/brand.json) memuat identitas, tagline, deskripsi, aset, konsep dan nama ekosistem. Jangan menaruh rahasia di berkas ini. [Adapter frontend](../../frontend/src/app/brand.ts) menurunkan nama aplikasi, judul browser dan kunci storage. [Plugin Vite](../../frontend/brandPlugin.ts) menghasilkan metadata HTML serta manifest untuk server dev dan build. Token magic dan cloud mengacu ke warna CSS yang sudah ada. Tidak ada service worker baru. Vite hanya menambahkan akses baca untuk satu berkas konfigurasi publik di luar frontend.

| Bagian | Nama atau aturan |
|---|---|
| Root, app identifier dan database | `luminova` |
| Frontend | `luminova-frontend` |
| Backend | `luminova-backend` dengan nama Composer `luminova/luminova-backend` sesuai [format vendor dan proyek](https://getcomposer.org/doc/04-schema.md#name) |
| Pipeline | `luminova-asset-pipeline` pada laporan generator |
| Cache dan local storage | Prefix `luminova`. `storageKey` memakai pemisah titik dua. Tidak ada penyimpanan data anak atau sesi baru |
| Cookie | `luminova_session`. Gunakan kebijakan [keamanan sesi](../standards/SECURITY_PRIVACY.md) |

[Config Brand CI4](../../backend/app/Config/Brand.php) dan [runner Blender](../../asset-pipeline/tests/smoke.py) membaca sumber yang sama. Pertahankan `config/brand.json` pada layout monorepo saat mengemas modul. Identitas paket deklaratif dipantau melalui `npm run verify:env`. Namespace PHP dan kontrak endpoint tidak berubah.

## Matriks dependency yang dikunci

Sumber versi lengkap adalah [package-lock frontend](../../frontend/package-lock.json) dan [composer.lock backend](../../backend/composer.lock). Scope npm terisolasi dengan `--prefix frontend`. Root tidak mempunyai dependency runtime.

| Bidang | Versi aktual | Alasan dan batas |
|---|---|---|
| UI | React dan React DOM 19.3.1, React Router 8.5.4, Zustand 5.1.0 | Rute lazy khusus DEV, preference di memori dan guard tertutup selama verifikasi wali belum tersedia |
| Build | Vite 8.4.4, plugin-react 6.3.1, TypeScript 6.0.3, Tailwind CSS dan plugin Vite 4.3.5 | Node 26.13.1 memenuhi engine. [typescript-eslint](https://typescript-eslint.io/users/dependency-versions/) 8.76.0 membutuhkan TS di bawah 6.1, versi 7 ditunda |
| Visual | Fontsource variable Fredoka dan Nunito 5.3.1, lucide-react 1.92.0 | WOFF2 Latin lokal berlisensi OFL, ikon ISC, tanpa request font eksternal |
| Engine | Three 0.187.0, Fiber 9.8.2, Drei 10.7.9, Howler 2.2.4 | Peer terverifikasi satu salinan React/Three, OrbitControls, AnimationMixer dan kanal audio. Chime dibuat lokal saat klik |
| Kualitas | ESLint 10.17.0, @eslint/js 10.0.1, plugin react-hooks 7.1.1, Prettier 3.10.3, Vitest 5.1.2, jsdom 31.3.0, Testing Library React 16.3.3 dan DOM 10.4.2, Playwright 1.66.0 | DOM dan browser riil diuji terpisah |
| Server | CI4 framework dan appstarter 4.7.7, PHP 8.4.26, Composer 2.10.3, PHPUnit 11.5.58 | [Framework](https://github.com/codeigniter4/CodeIgniter4/blob/v4.7.7/composer.json) menguji seri 11. [PHPUnit 11](https://phpunit.de/supported-versions.html) berada pada Life Support. Evaluasi pembaruan saat kompatibilitas CI4 tersedia |

Resolusi lockfile dilakukan sebelum pemasangan paket. Pemeriksaan npm dan Composer tidak melaporkan advisori pada saat audit. Lisensi utama MIT, Apache-2.0, ISC, OFL-1.1 dan BSD-3-Clause. Periksa juga atribusi dependensi transitif sebelum distribusi, termasuk data caniuse-lite (CC-BY-4.0) dan Lightning CSS (MPL-2.0). Metadata webgl-constants 1.1.1 di lock npm tidak mencantumkan lisensi, berkas LICENSE terpasang mencantumkan MIT. Tidak ada paket deprecated/abandoned yang ditandai dalam kedua lock. Npm melaporkan script opsional fsevents tanpa allowlist. Build dan dev server berhasil tanpa memaksa script.

**Tambahan Phase 02.** Motion 15.0.3 (MIT) menangani transisi React dan layout. GSAP 3.15.1 ([Standard License](https://gsap.com/standard-license/)) menangani urutan hadiah serta pemutaran terkontrol di lab. @axe-core/playwright 4.14.1 (MPL-2.0) hanya devDependency. Ketiganya terkunci di frontend. Verifikasi kembali syarat distribusi bila model penggunaan berubah. Instalasi lokal tanpa lifecycle scripts dan tanpa override peer melaporkan nol kerentanan npm pada waktu pemeriksaan.

**Tambahan Phase 03.** `@dimforge/rapier3d-compat` 0.21.0 menangani lab fisika, dipakai ulang melalui impor dinamis untuk pijakan Lumi pada Phase 04.

**Ditunda.** Blockly menunggu Coding City. PWA belum memasang service worker agar diagnostik dan API privat tidak tercache. Tidak ada paket global, override peer atau penonaktifan pemeriksaan keamanan.

## Studio Phase 02

Gerbang `import.meta.env.DEV` di [App](../../frontend/src/app/App.tsx) menjaga dynamic import dan rute /dev/*. Setiap layar memiliki batas Suspense. Sampel WebGL diimpor saat antarmuka karakter dibuka. Poster berada di source studio, tidak di public. Kontrol, suara dan data contoh tinggal di memori. Tidak ada endpoint baru. Tes produksi memeriksa string rute, penanda modul dan nama poster.

## Implementasi yang aktif

Phase 07 menghubungkan halaman keluarga, profil, consent dan kontrol sesi ke identitas Phase 06 dengan gerbang wali tertutup untuk penggunaan nyata. [Arsitektur keluarga](FAMILY_MANAGEMENT.md).

`frontend/src/app` menangani router, validasi env dan guard. `design` memiliki token CSS @theme dan akses JS. `features/diagnostics` merangkai service, store dan engine melalui satu Canvas. R3F mengatur resize, DPR 1/1,5/2, render on demand saat jeda, dan disposal objek deklaratif. Loader GLB memegang tanggung jawab explicit release primitive, sedangkan mixer menghapus action dan cache. Audio tanpa autoplay diinisialisasi dari klik. Page visibility menghentikan loop serta suara. Konteks hilang menahan animasi hingga restored.

`backend/app/Controllers/Api/V1` menangani HTTP, `Diagnostics` memeriksa DB, `Http` menyeragamkan respons dan exception, `Identity` menangani login orang tua, sesi terbatas dan pemeriksaan kepemilikan. Phase 06 memakai cURL CI4, OpenSSL dan `firebase/php-jwt` 7.3.1 untuk Google OIDC. [Migrasi identitas](DATABASE_SCHEMA.md) sudah diterapkan di MariaDB development. [Login email dan Google](AUTHENTICATION_SYSTEM.md) menggunakan satu ID orang tua, repositori dan sesi yang sama. Pengiriman SMTP dilakukan setelah transaksi akun. HTTP lokal dibatasi ke loopback development. Produksi hanya melalui HTTPS. Lihat [API](API_SPECIFICATION.md). Struktur selebihnya di bawah adalah target fase berikutnya.

## Peta monorepo yang direncanakan

| Lokasi | Pemilik tanggung jawab | Batas dependensi |
|---|---|---|
| `frontend/src/app` dan `features` | Router, gerbang akses, halaman keluarga, presenter, HTTP client | Baca DTO melalui adapter, tanpa akses DB |
| `frontend/src/design` | Token, komponen DOM, fokus, lokalisasi | Tidak mengimpor dunia atau scene |
| `frontend/src/game` | Orkestrasi sesi, registry template, reducer, intent input | Bergantung pada kontrak murni, tanpa renderer/HTTP langsung |
| `frontend/src/engine` | Renderer R3F, animasi, avatar, audio, pengelolaan aset | Menjalankan perintah presentasi dan mengembalikan intent, tanpa skor |
| `backend/app` | CI4 filters, controllers, use cases Identity, Family, Learning, Rewards, Privacy, repositories | HTTP → layanan domain → port penyimpanan. Modul lain lewat layanan, bukan tabel langsung |
| `backend/app/Database` | Migration dan seeder terversi | Khusus lingkungan dan izin yang sesuai |
| `asset-pipeline/` | Sumber, generator Blender, validasi dan ekspor | Manifest dan artefak teroptimasi dipublikasikan ke area runtime terpisah |
| `scripts/` | Orkestrasi lokal dan CI yang dapat diulang | Tanpa rahasia maupun perubahan global |
| `tests/` | Kontrak lintas modul, E2E, visual, benchmark dan fixture sintetis | Unit test dekat modul pemilik |
| `docs/` | Spesifikasi dan keputusan | [Indeks](../../README.md) menjadi pintu masuk |

## Jalur eksekusi

1. Shell DOM memuat sesi dan pengaturan aman. Router memilih mode tamu, orang tua atau bermain. Identitas sesi ada di cookie HttpOnly. Cache memori dipisahkan per konteks dan dibersihkan saat berganti.
2. Orkestrator memuat metadata yang diizinkan dan modul dunia sesuai permintaan. API memilih versi stage, memeriksa izin, lalu menerbitkan tantangan. Domain klien memetakan input DOM atau raycast menjadi intent yang sama.
3. Backend memvalidasi intent, menentukan hasil dan memperbarui progres secara atomik. Renderer, audio, HUD dan pengumuman aksesibilitas mengonsumsi hasil yang sama. Hilangnya WebGL tidak membatalkan transaksi.
4. Setelah timeout, pertahankan kunci operasi dan cocokkan snapshot sesi sebelum melanjutkan. Jangan menumpuk mutasi offline. Keluaran dari konteks profil lama diabaikan. Pekerjaan lama seperti penghapusan menggunakan antrean persisten dengan worker terbatas.
5. CI4 menyajikan JSON lewat `/api/v1` dan frontend melalui origin yang sama. Development kelak menggunakan proxy lokal tanpa mengubah konfigurasi global. Pisahkan cache aset publik ber-hash dari semua respons privat.

## Penilaian stack

| Bidang | Rekomendasi dan alasan | Verifikasi sebelum adopsi |
|---|---|---|
| React, TypeScript, Vite | React dan React DOM 19 pada rilis yang sama, TS strict, Vite. Node lokal 26.13.1 melampaui batas minimum [Vite](https://vite.dev/guide/) | Cek engines versi terpilih, plugin React, typecheck terpisah dan build ARM64 |
| Tailwind CSS | v4 sebagai konsumen token CSS terpusat. [Fitur CSS modern](https://tailwindcss.com/docs/compatibility) mengasumsikan Chrome 111+, Safari 16.4+, Firefox 128+ | Cocokkan target build Vite, CSS dan daftar perangkat PO. Uji browser riil sebelum menjanjikan dukungan |
| Zustand | Untuk state lintas layar yang benar-benar dibagi. State lokal dan reducer murni cukup pada prototipe | Periksa [peer React](https://github.com/pmndrs/zustand/blob/main/package.json), selector sempit, reset profil, tanpa persist data privat |
| Three.js, R3F, Drei | [Fiber 9 berpasangan dengan React 19](https://r3f.docs.pmnd.rs/getting-started/introduction). Gunakan satu salinan Three dan helper Drei terpilih | Potong rentang peer [Fiber](https://github.com/pmndrs/react-three-fiber/blob/master/packages/fiber/package.json) dan [Drei](https://github.com/pmndrs/drei/blob/master/package.json) pada tag sebenarnya termasuk batas minor, types dan React DOM. Uji load, unmount dan remount |
| WebGL2, WebGPU, shader | [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) sebagai baseline. GLSL hanya untuk efek terukur. WebGPU dan TSL eksperimen setelah paritas | Uji dukungan, kehilangan context dan fallback. Shader GLSL khusus tidak diasumsikan portabel ke WebGPU |
| AnimationMixer, Motion, GSAP | Mixer untuk clip, CSS untuk UI sederhana. [Motion](https://motion.dev/docs/react) bila perlu gesture/layout. GSAP hanya untuk timeline terkoordinasi, tanpa menimpa properti yang dimiliki Motion | Satu penulis setiap properti, audit lisensi distribusi, biaya bundle dan cleanup. Jangan memasang keduanya secara default |
| Rapier | Aktif di lab fisika dan jalur batu Lumi. Matching tidak memerlukan simulasi rigid body | Bila perlu, cek [binding R3F](https://github.com/pmndrs/react-three-rapier), WASM, CSP, langkah tetap dan waktu muat mobile |
| Howler.js | Adapter audio tunggal. Coba Web Audio/HTMLAudio, gunakan [Howler](https://github.com/goldfire/howler.js) jika manfaat sprite, fallback dan pengaturan kanal terbukti | Uji gesture iOS, interupsi dan codec. Hindari dua pengelola audio |
| Blockly | Hanya chunk Coding City setelah interaksi dasar lolos. Blok → instruksi domain terbatas | [Dokumentasi Blockly](https://docs.blockly.com/guides/app-integration/running-javascript/) membahas eksekusi. Proyek melarang eval dan JS bebas. Uji keyboard, sentuhan, langkah dan nesting terbatas |
| Blender, bpy, GLB/glTF | Generator headless dengan Python bawaan Blender. Python sistem hanya orkestrator | Uji round-trip rig, morph dan warna pada versi aktual di [pipeline](../engine/ASSET_PIPELINE.md) |
| PHP dan CodeIgniter 4 | PHP 8.4.26 memerlukan [CI4 minimal 4.6.0](https://codeigniter4.github.io/userguide/intro/requirements.html). Pilih patch terpelihara yang kompatibel dengan Composer dan ekstensi | Composer, Spark, PHPUnit dan server harus memakai PHP 8.4. Verifikasi SAPI web terpisah. PHP default 7.4 dibiarkan |
| MariaDB, MySQLi | Target SQL tetap 10.4.22. mysqlnd lokal tersedia. [Dukungan 10.4 berakhir 18 Juni 2024](https://mariadb.org/about/#maintenance-policy) | Uji driver, tipe, FK dan transaksi pada DB uji 10.4.22. Klien MySQL 8 tidak menentukan dialek. Usulkan migrasi versi terdukung terpisah sebelum produksi |
| Google OAuth 2.0/OIDC | Backend menukar authorization code untuk identitas orang tua. Sesi server, tanpa token di frontend | Cek pustaka PHP terpelihara, PKCE, JWKS, callback dan [kontrol akses](../standards/SECURITY_PRIVACY.md) |
| Vitest, Playwright, PHPUnit | [Vitest](https://vitest.dev/guide/) mensyaratkan Vite ≥6.4 dan Node ≥22.12 pada panduan yang ditinjau. [Playwright](https://playwright.dev/docs/intro) mencantumkan Node 26.x. Gunakan screenshot bawaannya | Cocokkan runner dengan OS, browser dan lockfile. Pilih irisan versi [PHPUnit](https://phpunit.de/supported-versions.html), CI4 dan [appstarter](https://github.com/codeigniter4/appstarter/blob/master/composer.json). Dukungan PHP saja tidak menjamin integrasi |
| PWA dan Nginx | Shell installable setelah pembaruan cache aman. Reverse proxy Nginx hanya bila deployment perlu | HTTPS, MIME GLB/WASM, fallback SPA di luar API, purge versi, rollback build dan uji perangkat |

## Kebijakan pembaruan dependency

Kunci versi persis melalui lockfile frontend dan backend setelah uji peer, keamanan dan lisensi. Simpan matriks terpilih di log keputusan. Hindari override paksa untuk konflik dependensi. Tambahkan fitur opsional hanya pada fase penggunaannya sesudah pembuktian manfaat dan biaya. Terapkan [pengujian](../standards/TESTING_STRATEGY.md) untuk setiap potongan vertikal.

## Phase 03–04 · Perakitan karakter di browser

Entrypoint DEV memuat Playground, studi proporsi dan empat layar Lumi secara malas. Satu StageCanvas memegang WebGL dan satu pemilik frame memperbarui waktu, pose, kamera, cahaya, partikel, interaksi serta statistik. Mode diam merender saat ada perubahan. Modifier kamera untuk target karakter bersifat opsional dan tidak mengubah preset dunia.

Vite hanya melayani nama GLB, PNG dan JSON lokal yang cocok pola middleware. URL dari JSON pengguna tidak pernah dipakai. AssetShelf memverifikasi ukuran dan SHA-256 terhadap manifest lokal, menahan referensi yang masih dipakai lalu melepas resource setelah referensi terakhir. Integritas terhadap manifest lokal tidak menjamin keaslian bila keduanya diganti. Rig dan material mutable dibuat per aktor. Lihat [kontrak karakter](../engine/CHARACTER_SYSTEM.md) dan [bukti isolasi](../management/PHASE_04_REPORT.md).

## Beranda Phase 05

React Router menampilkan [LandingPage](../../frontend/src/features/landing/LandingPage.tsx) di `/` dan `/masuk`. Navigasi bab menggunakan fragmen URL dan gulir asli. Experience menaungi kontrol, terjemahan dan modal yang sama. Theatre menghubungkan satu StageCanvas melalui portal React ke tempat yang terlihat. Pemuatan Scene dan audio dipisah dari berkas awal. Halaman `/` tidak memanggil API identitas. Dialog `/masuk` memeriksa sesi melalui [adapter React](../../frontend/src/app/session.tsx).

Vite menyertakan metadata, ikon, manifest dan gambar sosial lokal. Development memakai noindex, build menerbitkan robots.txt. Hosting SPA kelak harus meneruskan kedua jalur publik, memberi 404 untuk rute internal serta mengatur URL absolut sesuai domain yang disetujui. HTML semantik dapat digunakan tanpa WebGL setelah JavaScript aktif. Prerender dipertimbangkan kembali bila diperlukan perayap tanpa JavaScript.
