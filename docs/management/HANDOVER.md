# Luminova · Serah terima proyek

22 Desember 2026 · Piknik Hewan 3D · Buka [peta uji](http://127.0.0.1:5173/dev/adventure/luna?world=animals&stage=animal-picnic). Dari frontend, jalankan `npm run e2e -- animals.spec.ts --headed` dengan kedua server DEV aktif. Periksa seret setelah pointer capture hilang, pelepasan di luar mangkuk, pembatalan sentuh, dan cadangan tanpa WebGL. Model dan interaksi dijelaskan di [desain dunia](../game/WORLD_DESIGN.md#piknik-hewan). Uji iPad/HP fisik masih terbuka. Perubahan lokal belum di-commit.

Animals aktif di Preschool dengan Piknik Hewan. Lima ronde per level untuk 20 level dan progres server melalui release animals-1. Jalur uji langsung di /dev/adventure/luna?world=animals&stage=animal-picnic. Tidak ada migrasi baru.

RoboRules memakai layout arena dari URL bermain, termasuk saat data level belum siap. Layar muat arena menggantikan pratinjau pulau pada jalur tersebut. Peta tetap tersedia saat kembali memilih dunia atau permainan.

Editor RoboRules menampilkan Ulangi di akhir urutan yang diulang. Membuat pengulangan otomatis membuka posisi untuk mengisi perintah. Penutup internal tidak ditampilkan dan pengulangan kosong belum bisa dijalankan.

Math Single menyimpan pasangan dan percobaan per soal. Salah dua kali memunculkan petunjuk dan soal setara. Level bisa selesai dengan atau tanpa bintang. Bintang per level membutuhkan satu permainan bersih pada kedua babak. SQLite DEV menambahkan kolom nullable math_state secara aditif. Migrasi MariaDB development 000005 terpasang pada 22 Desember 2026 sebagai batch 4. Metadata MariaDB mengonfirmasi attempts.math_state bertipe TEXT dan menerima NULL.

Sesi anak yang masih sah diperpanjang saat mulai bermain dan saat menerima aktivitas yang diizinkan. Math Battle DEV menyegarkan sesi saat kartu dipilih, paling sering sekali per menit. Batas waktu bermain dan timer ronde tetap berlaku. Uji backend mencakup sesi mendekati kedaluwarsa dan penolakan sesi yang sudah habis.

22 Desember 2026 · Buka [Preschool](http://127.0.0.1:5173/dev/adventure?group=preschool). Animals membuka Piknik Hewan. Tes peta dan regresi ada di adventure.spec.ts, worlds.spec.ts, puzzle.spec.ts, math-single.spec.ts, math-battle.spec.ts dan robo.spec.ts. Hasil PHP 47 tes dan frontend 104 tes.

22 Desember 2026 · [Math Battle](../engine/GAME_TEMPLATE.md) memakai BattleArena.tsx dan MathBattle.tsx untuk ekspresi hasil akhir serta mathBattle.css untuk dua tombol transparan. Periksa jarak antara sepatu dan tombol saat perangkat diputar. Bintang menggunakan geometri bersama mathStar.ts. Ulangi `npm --prefix frontend run e2e -- math-battle.spec.ts` dengan profil sintetis. Verifikasi manual di iPad atau HP fisik belum dilakukan. Tidak ada perubahan server, skema atau rilis.

22 Desember 2026 · Buka `/dev/adventure/luna?world=math-mountain&stage=math-battle` untuk dua pemain sintetis. Ganti Luna dengan `preview` untuk kondisi satu profil. Jalankan `npm --prefix frontend run e2e -- math-battle.spec.ts`. Hasil ronde disimpan dalam sesi DEV. Memuat ulang ketika bermain mengulang papan ronde aktif dengan tenggat semula. Progres Single tetap terpisah.

22 Desember 2026 · Math Single mempertahankan garis benar selama babak berlangsung. MathSingle.tsx mengantrekan jawaban, learning.ts memakai token baru dari respons DEV dan mathScene.ts hanya mengubah material kartu saat dipilih. Jalankan `npm --prefix frontend run e2e -- math-single.spec.ts` dan `npm --prefix frontend test -- src/features/adventure/learning.test.ts`. Uji memakai Luna sintetis. Latensi profil pribadi dan perangkat fisik belum diukur. Tanpa perubahan server, skema, commit atau rilis.

22 Desember 2026 · [Math Mountain Single](http://127.0.0.1:5173/dev/adventure/luna?world=math-mountain&stage=math-single) menggantikan pratinjau kosong setelah brief [D43](DECISION_LOG.md). Jalankan `npm run dev` lalu pilih Level 1. [Panggung dan bank soal](../engine/GAME_TEMPLATE.md) tersambung ke Stage, Engine dan [kontrak sesi](../architecture/API_SPECIFICATION.md). Lima pasangan menyimpan satu babak. Muat ulang di tengah babak mengulang babak itu. Bintang level diberikan setelah dua babak. Di DEV, SQLite terpisah dari MariaDB. Battle tetap Coming Soon dan tautan lama tetap berfungsi. Verifikasi Chrome menggunakan profil sintetis, termasuk simulasi 429 dan emulasi ponsel. Uji ulang dengan `npm --prefix frontend run e2e -- math-single.spec.ts`. Tinjauan di perangkat fisik masih terbuka. Vite memperingatkan ukuran bundel utama dan StageCanvas di atas 500 kB. Perubahan lokal belum dikomit atau dirilis.

21 Desember 2026 · PO menyetujui peta 20 level Math Single. Uji /dev/adventure/luna?world=math-mountain&stage=math-single. AdventurePage dan MathSingleMap memakai TrailPath dan TrailModel dengan 20 WebP buatan trail.py. Peta hanya pratinjau tanpa sesi, soal atau bintang. Battle tetap Coming Soon. Pertahankan tautan lama Jembatan Bentuk secara terpisah. Tunggu brief sebelum membangun permainan Single. Tes terkait lulus di Chrome desktop dan emulasi ponsel. Tes visual beranda landing-worlds.png berbeda pada gambar pulau dan perlu ditinjau terpisah. Tidak ada migrasi atau perubahan API.

21 Desember 2026 · PO meminta menu Math Mountain terpisah dari game lama. AdventurePage.tsx, adventure.css dan worlds.spec.ts berisi perubahan lokal. Tunggu brief PO sebelum membuat Math Single. Battle hanya informasi. Tautan Jembatan Bentuk tetap terpisah untuk kompatibilitas. Tidak ada perubahan API, database atau tahap baru. Perangkat fisik belum diuji.

21 Desember 2026 · Pratinjau Bantuan menurunkan gerbang sesuai pasangan tombol di level 8, 15 dan 20. Uji Chrome mencakup animasi, aktivasi terpisah dan pemulihan gerbang.

21 Desember 2026 · Bantuan RoboRules memperlihatkan tombol turun dan berubah hijau ketika simulasi mencapai perintah aktivasi yang valid. Saat bermain, tombol mengikuti langkah aktual.

21 Desember 2026 · Garis Bantuan RoboRules mengikuti tinggi tombol. Pratinjau berhenti di tombol sampai perintah aktivasi ditambahkan sebelum maju.

21 Desember 2026 · RoboRules menahan Lumi di tombol yang belum ditekan saat maju atau mendorong. Close-up memberi petunjuk aktivasi. Aturan klien dan server diuji bersama.

21 Desember 2026 · RoboRules level 8 memperjelas perintah aktivasi. Pijakan Lumi mengikuti tinggi tombol dan gerbang menyusut saat dibuka. Uji scene Chrome mencakup aktivasi, lintasan dan reset.

21 Desember 2026 · RoboRules 3D memakai toolbar transparan tanpa blur. Awan bergeser, planet mengayun dan bintang berkilau. Chrome dengan profil sintetis Luna menunjukkan latar diam saat preferensi kurangi gerakan aktif.

21 Desember 2026 WIB · PO secara eksplisit mengizinkan HTTPS lokal, sertifikat DEV dan perubahan origin/proxy. Aktivasi selesai: frontend https://10.12.120.58:5173, backend tetap loopback 8080; file TLS 30 hari di .local/tls dan konfigurasi di kedua .env yang diabaikan Git. Trust store dan firewall tidak diubah. Probe HTTPS dengan CA sertifikat lokal eksplisit menghasilkan 200 untuk beranda, health dan session; mode guest serta cookie Secure terverifikasi. Login browser menunggu pemeriksaan Chrome/peninjauan sertifikat oleh PO. Penolakan aktivasi sebelumnya terselesaikan melalui izin spesifik ini; batas D10 tetap berlaku.

21 Desember 2026 WIB · Login Chrome pada origin IP HTTP direproduksi gagal: origin frontend berbeda dari AUTH_WEB_ORIGIN loopback dan kebijakan menolak autentikasi HTTP non-loopback. Dukungan HTTPS Vite, penimpaan header proxy, trust proxy loopback development opt-in, serta generator sertifikat lokal 30 hari disiapkan. Aktivasi konfigurasi/sertifikat ditolak auto-review karena perlu persetujuan eksplisit untuk perubahan batas TLS/proxy/origin; belum diterapkan. Tidak ada trust store atau firewall diubah. Typecheck dan format Vite lulus; PHP lint App lulus. PHPUnit IdentityTest+FoundationTest lulus 27 tes/352 assertion dengan OPENSSL_CONF khusus proses; percobaan awal gagal karena konfigurasi OpenSSL Windows. Login HTTPS/browser dan perangkat iPad belum diuji. Lanjutkan setelah izin PO untuk aktivasi HTTPS, lalu tinjauan sertifikat oleh PO dan uji login ulang. Rincian di AUTHENTICATION_SYSTEM.

21 Desember 2026 WIB · Reset administratif satu akun orang tua development selesai atas permintaan eksplisit PO. Skema InnoDB dan akun lokal diperiksa sebelum transaksi. Hash baru diverifikasi dengan password_verify; sesi lama dicabut dan token reset tertunda dinonaktifkan, audit password_reset dicatat. Status akun, verifikasi wali dan data keluarga tidak diubah. Tidak ada kredensial dalam dokumen. Belum diuji login browser setelah reset; pesan sesi pada origin jaringan masih memerlukan diagnosis jika terulang. Catatan menunggu kata sandi sebelumnya telah terselesaikan.

21 Desember 2026 WIB · Permintaan reset administratif diperiksa pada LocalAccount dan IdentityRepository. Belum ada perubahan DB: kata sandi yang diminta lebih pendek daripada kebijakan minimum 12 karakter. Menunggu pilihan kata sandi yang memenuhi kebijakan; sesi, status akun dan data keluarga tidak diubah. Login melalui origin jaringan sebelumnya ditolak dengan pesan sesi/verifikasi ulang; penyebab belum didiagnosis.

21 Desember 2026 WIB · PO mengizinkan uji akses jaringan. FRONTEND_HOST=10.12.120.58 disimpan hanya di frontend/.env yang diabaikan Git; default tetap loopback. Beranda berhasil dimuat pada Chrome Windows melalui http://10.12.120.58:5173/. Backend tetap 127.0.0.1:8080. Belum diuji dari iPad/VPN; firewall tidak diubah. Izin ini untuk preview lokal, tanpa migrasi atau rilis.

21 Desember 2026 WIB · Startup Windows di `E:\xampp\htdocs\otherproject\luminova`: PHP 8.4.28 di `E:\runtime\php84\php.exe`, Node 26.15.1 di `C:\nvm4w\nodejs`. Dependency dipasang dari kedua lockfile; `.env` backend dibuat dari contoh dengan DB kosong. Launcher mendukung named pipe Windows dan override `LUMINOVA_PHP`. Beranda port 5173 dan health API port 8080 HTTP 200; status DB HTTP 503, belum dikonfigurasi. Jalankan/hentikan memakai npm.cmd eksplisit pada README. `verify:env` gagal pada path macOS; verifikasi runtime Windows terpisah lulus untuk ekstensi PHP yang diperlukan. Uji dokumentasi 4/5 lulus, pemeriksa tautan gagal karena pemisah path Windows. Belum diuji browser, login, gameplay atau DB live; tidak ada migrasi. Perubahan sesi: launcher, README, PROGRESS, HANDOVER dan CHANGELOG. Lanjutkan dengan konfigurasi DB lokal dari PO lalu periksa status baca-saja; jangan ulang migrasi.

**Phase 11 · IN REVIEW · READY WITH LIMITATIONS**

**Phase 11A · 20 Desember 2026 · IN REVIEW · READY WITH LIMITATIONS**

21 Desember 2026 · Kamera tampilan pulau terpisah dari pilihan aktivitas. Pratinjau jalur RoboRules memakai simulasi lokal dan berhenti saat Bantuan dimatikan. Uji sintetis Chrome mencakup tombol bantuan dan peta. Sebanyak 43 uji unit dan 5 regresi browser terarah lulus. Ponsel fisik belum diuji.

21 Desember 2026 · Navigasi peta ke profil menggunakan rute /keluarga dan tetap mengikuti sesi aktif. Chrome dengan dua profil sintetis memverifikasi kembali ke daftar lalu memilih nama dan avatar lain. Pemeriksaan tata letak mencakup lebar 320–1440 piksel.

21 Desember 2026 · [Jalur bersama](../../frontend/src/components/ui/Trail.tsx) menghubungkan 20 level RoboRules dan lima langkah beranda. [Generator](../engine/ASSET_PIPELINE.md) membuat WebP transparan tanpa kanvas tambahan saat bermain. Uji menggunakan profil sintetis di Chrome, termasuk tata letak ponsel. Uji perangkat fisik belum dilakukan. Data, sesi dan progres tidak diubah.

21 Desember 2026 · [Peta 3D](http://127.0.0.1:5173/dev/adventure/luna) menggunakan satu kanvas. Ubah [objek dunia](../../frontend/src/features/adventure/atlasLandmark.ts) lalu jalankan [generator miniatur](../engine/ASSET_PIPELINE.md) saat Vite aktif. Pada 10 perjalanan Color Kingdom, peta kembali ke 75 geometri dan 22 tekstur setiap kali. Chrome diuji pada lebar 320–1440 piksel. Perangkat fisik dan tinjauan seni masih terbuka. Tidak ada perubahan API atau database.

21 Desember 2026 · Kamera RoboRules kini sejajar wajah Lumi pada semua close-up. Uji arah kamera mencakup 20 level untuk kemenangan, langkah kurang, keluar papan dan lubang. Perayaan level 2 diperiksa di Chrome desktop dan simulasi ponsel.

21 Desember 2026 · RoboRules menghapus tombol Jeda saat program berjalan dan pembaruan sesi setiap 11 detik. Pilihan level membuka atau memperbarui sesi. Hasil dan bantuan tetap dicatat saat digunakan. Satu Langkah tetap menyediakan Lanjut.

21 Desember 2026 · [RoboRules](../engine/GAME_TEMPLATE.md) mendekatkan kamera saat Lumi jatuh dari papan atau masuk lubang. Lumi kembali dengan wajah murung dan petunjuk sebelum kamera kembali menampilkan papan. Jika langkah kurang, kamera turun sejajar wajah Lumi yang bingung dan menggaruk kepala, lalu kembali ke papan. Uji level 1 dengan 10 kali Maju lalu urungkan satu langkah dan jalankan lagi. Setelah server menerima kemenangan, kamera mendekat sesuai ukuran layar, Lumi mengangkat satu tangan di tengah bintang dan level berikutnya terbuka otomatis. Level 20 tetap menampilkan hasil akhir.

21 Desember 2026 · [Papan RoboRules](http://127.0.0.1:5173/dev/adventure/luna?world=coding-city&stage=robo-rules) memenuhi layar dengan jalur kristal pastel, langit berbintang, toolbar buram dan kartu perintah mengambang. Lumi memakai animasi jalan. Ketika gagal, Lumi menoleh ke pemain dengan ekspresi bingung dan petunjuk sesuai penyebabnya. Simulasi dan progres tetap sama.

21 Desember 2026 · [RoboRules](http://127.0.0.1:5173/dev/adventure/luna?world=coding-city&stage=robo-rules) menampilkan seluruh 20 level dalam satu jalur berkelok tanpa pergantian halaman. Bintang emas menandai level yang telah selesai berdasarkan `roboBest`. Hadiah dan aturan progres tetap sama. Setiap baris berisi lima level di desktop dan dua di layar kecil.

21 Desember 2026 · [Peta Petualangan](http://127.0.0.1:5173/dev/adventure/luna) menampilkan enam pulau dalam satu baris tanpa garis penghubung, bilah gulir atau kontrol kamera. Geser atau gunakan panah untuk memindahkan Lumi sampai ke kedua ujung. Satu klik membuka aktivitas pulau. Mode gerakan terbatas meniadakan lompatan. [Coding City](http://127.0.0.1:5173/dev/adventure/luna?world=coding-city) memakai deretan yang sama. RoboRules langsung membuka pilihan level, tiga game lain masih terkunci.

[Uji RoboRules](http://127.0.0.1:5173/dev/adventure/luna?world=coding-city&stage=robo-rules) · [Laporan 11A](PHASE_11A_REPORT.md) · [QA visual](PHASE_11A_VISUAL_QA.md). D40 membuka 20 level lokal. Lima permainan lain tetap masing-masing tiga level. D10/D11 tetap tertunda. Berhenti sebelum Phase 12.

19 Desember 2026 · [Progres 16 fase](PROGRESS.md#progres-pengembangan-per-fase) · [Laporan 06](PHASE_06_REPORT.md) · [Panduan autentikasi](../architecture/AUTHENTICATION_SYSTEM.md) · [Aturan](../../AGENTS.md). Lanjutkan dari bagian 29–30 setelah izin PO.

## 1. Ringkasan eksekutif

Kartu kustom menggunakan satu StageCanvas bergantian untuk merender konfigurasi tersimpan dan klip Wave. Kartu contoh lama tetap memakai WebP.

Di [ruang keluarga](http://127.0.0.1:5173/keluarga), akun DEV dengan email terverifikasi dan mode pending_guardian dapat membuat hingga enam desain sendiri. Masukkan nama panggilan, pilih tampilan Lumi dan simpan. Nama dan konfigurasi terikat akun di MariaDB. Masuk dari perangkat lain harus mengakses server yang sama. URL loopback hanya untuk mesin lokal. Progres permainan DEV tetap terpisah di SQLite per sesi. Profil aktif, data anak lain, consent, D10 dan D11 tidak berubah.

Uji 43 kasus PHP termasuk dua sesi akun dan isolasi keluarga. Chrome 8 kasus dengan respons identitas dan desain simulasi, termasuk dua konteks dan tampilan dua karakter berbeda. MariaDB diuji dalam transaksi sintetis yang dibatalkan setelah verifikasi tambah, baca, ubah dan versi. Belum diuji pada dua perangkat fisik.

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

**Phase 11 · Enam dunia.** [Peta](http://127.0.0.1:5173/dev/adventure) membuka enam permainan sintetis. Lihat [laporan terbaru](PHASE_11_REPORT.md) untuk perubahan, pengujian, cakupan bukti dan backlog. Hasil fase sebelumnya di bawah adalah riwayat.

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

20 Desember 2026 WIB · MariaDB development `luminova` di `10.12.120.58` memiliki 19 tabel. Migrasi 000003 CreateAvatars dan 000004 CreateLearning selesai pada batch 3. Keempat migrasi tercatat. Jangan mengulang migrasi. [Skema](../architecture/DATABASE_SCHEMA.md) · [Kontrak API](../architecture/API_SPECIFICATION.md).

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

**19 Desember · Phase 08.** Creator dan penyimpanan sintetis teruji. Migrasi sudah diterapkan 20 Desember 2026. [Laporan, tangkapan layar dan performa](PHASE_08_REPORT.md).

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
- **Izin terpisah** diperlukan untuk perubahan database aktif, penggunaan data nyata, pembukaan Phase 12, commit, push dan deployment. Persetujuan satu tindakan tidak membuka tindakan lainnya.

## 29. Rekomendasi langkah berikutnya

**Berhenti setelah Phase 11A.** Ikuti [laporan](PHASE_11_REPORT.md) dan [QA](PHASE_11_VISUAL_QA.md). Tinjau rubrik visual, aksesibilitas dan perangkat fisik. Migrasi 08/10 selesai. Phase 12, D10 dan D11 masih menunggu keputusan tersendiri. Jangan menjalankan migrasi massal.

## 30. Petunjuk bagi kontributor berikutnya

1. Baca dokumen ini, [AGENTS](../../AGENTS.md), [PROGRESS](PROGRESS.md), [ROADMAP](ROADMAP.md) dan keputusan terkait. Periksa apakah ada instruksi PO yang lebih baru dan catat cakupannya.
2. Cocokkan `git rev-parse --show-toplevel`, `git status -sb`, `git log -1 --oneline`, `git diff`, `git diff --cached` dan berkas baru dengan bagian 23–24. Pertahankan pekerjaan pengguna. Periksa bagian yang berubah sebelum menyimpulkan status lama masih berlaku.
3. Untuk verifikasi yang diizinkan, ikuti bagian 20–22. Jika status kembali 503, periksa akses lingkungan development bersama pemiliknya, ulangi API dan diagnostik lalu regresi lengkap. Jangan membuat ulang DB atau mengubah konfigurasi global.
4. Lanjutkan hanya lingkup yang disetujui dari bagian 10 dan 29. Jangan mengganti empat sistem bersama, menduplikasi studio atau memperlakukan ilustrasi sebagai implementasi domain.
5. Setelah pekerjaan selesai, perbarui progres dan handover. Sebelum jeda, tulis bukti, uji gagal, berkas yang masih berubah, keputusan tertunda dan langkah lanjut. Sinkronkan spesifikasi, keputusan dan changelog jika relevan.

## 31. Pembaruan terakhir

19 Desember 2026 WIB · Dasar Phase 11 `main@d424870` · **READY WITH LIMITATIONS**. Bukti dan perubahan masih di workspace. Kesiapan serah terima terpisah dari penerimaan rilis.
