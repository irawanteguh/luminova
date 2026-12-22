# Luminova · Riwayat perubahan

22 Desember 2026 · Piknik Hewan kini menampilkan taman 3D layar penuh, lima hewan yang lebih besar, serta makanan dan mangkuk 3D. Seret langsung dari piring dengan mouse atau sentuhan. Ketuk, keyboard dan ilustrasi cadangan tetap tersedia.

Animals aktif di Preschool dengan Piknik Hewan. Lima ronde per level untuk 20 level dan progres server melalui release animals-1. Jalur uji langsung di /dev/adventure/luna?world=animals&stage=animal-picnic. Tidak ada migrasi baru.

RoboRules memakai layout arena dari URL bermain, termasuk saat data level belum siap. Layar muat arena menggantikan pratinjau pulau pada jalur tersebut. Peta tetap tersedia saat kembali memilih dunia atau permainan.

Editor RoboRules menampilkan Ulangi di akhir urutan yang diulang. Membuat pengulangan otomatis membuka posisi untuk mengisi perintah. Penutup internal tidak ditampilkan dan pengulangan kosong belum bisa dijalankan.

Math Single menyimpan pasangan dan percobaan per soal. Salah dua kali memunculkan petunjuk dan soal setara. Level bisa selesai dengan atau tanpa bintang. Bintang per level membutuhkan satu permainan bersih pada kedua babak. SQLite DEV menambahkan kolom nullable math_state secara aditif. Migrasi MariaDB development 000005 terpasang pada 22 Desember 2026 sebagai batch 4. Metadata MariaDB mengonfirmasi attempts.math_state bertipe TEXT dan menerima NULL.

Sesi anak yang masih sah diperpanjang saat mulai bermain dan saat menerima aktivitas yang diizinkan. Math Battle DEV menyegarkan sesi saat kartu dipilih, paling sering sekali per menit. Batas waktu bermain dan timer ronde tetap berlaku. Uji backend mencakup sesi mendekati kedaluwarsa dan penolakan sesi yang sudah habis.

22 Desember 2026 · Preschool menjadi pulau pertama di peta utama. Color Kingdom, Number Island dan Alphabet Forest dikunci. Animals segera hadir. Tautan lama menuju pulau terkait dan progres tersimpan. Math Battle mengabaikan klik susulan dari sentuhan serta input kartu dari babak yang sudah berganti.

22 Desember 2026 · Kedua pemain Math Battle bisa duduk berhadapan atau berdampingan. Menu titik tiga menggantikan deretan kontrol di arena. Saat pertandingan berakhir, Lumi terlihat utuh di atas tombol transparan Peta level dan Main kembali. Lumi yang menang bersorak di antara bintang. Lumi yang kalah sempat murung lalu kembali bersemangat. Saat seri, keduanya tersenyum.

22 Desember 2026 · Math Mountain membuka Battle lokal dua pemain di satu layar. Tersedia 20 level, pilihan 3, 5 atau 7 ronde dan 5, 10 atau 15 soal per pemain per ronde. Timer opsional mati secara bawaan. Keluarga dengan satu profil mendapat tautan untuk menambah profil.

22 Desember 2026 · Math Single mempertahankan garis setiap pasangan benar sampai pergantian babak. Kartu lain tetap bisa dipilih selama pemeriksaan server. Transisi babak dan level lebih singkat.

22 Desember 2026 · Math Mountain Single dapat dimainkan dengan 200 soal, dua babak per level, papan pulau 3D, reaksi Lumi, garis cahaya dan bintang progres. Mendukung latihan, ID/EN, keyboard, sentuhan dan tampilan tanpa WebGL. Battle masih Coming Soon.

21 Desember 2026 · Pilihan Single di Math Mountain kini membuka peta 20 level dengan miniatur matematika. Jalur berlanjut tanpa pergantian halaman. Soal belum tersedia dan Battle tetap Coming Soon.

21 Desember 2026 · Math Mountain menampilkan dua pilihan mode yang belum dapat dimainkan. Single menunggu brief dan Battle berlabel Coming Soon. Kartu berjajar di desktop dan dapat digeser di layar kecil.

21 Desember 2026 · Pratinjau Bantuan menurunkan gerbang sesuai pasangan tombol di level 8, 15 dan 20. Uji Chrome mencakup animasi, aktivasi terpisah dan pemulihan gerbang.

21 Desember 2026 · Bantuan RoboRules memperlihatkan tombol turun dan berubah hijau ketika simulasi mencapai perintah aktivasi yang valid. Saat bermain, tombol mengikuti langkah aktual.

21 Desember 2026 · Garis Bantuan RoboRules mengikuti tinggi tombol. Pratinjau berhenti di tombol sampai perintah aktivasi ditambahkan sebelum maju.

21 Desember 2026 · RoboRules menahan Lumi di tombol yang belum ditekan saat maju atau mendorong. Close-up memberi petunjuk aktivasi. Aturan klien dan server diuji bersama.

21 Desember 2026 · RoboRules level 8 memperjelas perintah aktivasi. Pijakan Lumi mengikuti tinggi tombol dan gerbang menyusut saat dibuka. Uji scene Chrome mencakup aktivasi, lintasan dan reset.

21 Desember 2026 · RoboRules 3D memakai toolbar transparan tanpa blur. Awan bergeser, planet mengayun dan bintang berkilau. Chrome dengan profil sintetis Luna menunjukkan latar diam saat preferensi kurangi gerakan aktif.

21 Desember 2026 · Peta utama menampilkan pulau lebih utuh dengan blur bertahap di bawah. Bantuan RoboRules dapat dinyalakan dan dimatikan untuk melihat jalur perintah.

21 Desember 2026 · Dukungan HTTPS preview development disiapkan, belum diaktifkan: sertifikat lokal tanpa perubahan trust store, proxy TLS opt-in loopback, dan origin HTTPS. Perlindungan login HTTP tetap berlaku.

21 Desember 2026 WIB · PO mengizinkan uji akses jaringan. FRONTEND_HOST=10.12.120.58 disimpan hanya di frontend/.env yang diabaikan Git; default tetap loopback. Beranda berhasil dimuat pada Chrome Windows melalui http://10.12.120.58:5173/. Backend tetap 127.0.0.1:8080. Belum diuji dari iPad/VPN; firewall tidak diubah. Izin ini untuk preview lokal, tanpa migrasi atau rilis.

21 Desember 2026 · Launcher development mendukung PHP 8.4 eksplisit dan named pipe Windows, dengan override `LUMINOVA_PHP`. README memuat perintah npm.cmd Windows. Startup HTTP beranda dan health terverifikasi; koneksi DB belum disiapkan.

21 Desember 2026 · Menambahkan tombol kembali ke profil anak pada peta utama. Tombol kembali di dalam dunia dan level tetap menuju halaman sebelumnya dalam permainan.

21 Desember 2026 · Ikon lingkaran RoboRules dan jejak beranda diganti dengan miniatur 3D bertema. Efek hover dihapus. Garis jalur mengikuti ukuran layar dan meneruskan progres sampai level yang terbuka.

21 Desember 2026 · Enam pulau imersif dengan istana pelangi, dermaga buah dan mercusuar, pohon alfabet, gunung berhitung, kota robot serta teka-teki bentuk. Pilihan aktivitas memakai panggung yang sama. Miniatur beranda dan gambar cadangan WebGL mengikuti model 3D.

21 Desember 2026 · Kamera RoboRules kini sejajar wajah Lumi pada semua close-up. Uji arah kamera mencakup 20 level untuk kemenangan, langkah kurang, keluar papan dan lubang. Perayaan level 2 diperiksa di Chrome desktop dan simulasi ponsel.

21 Desember 2026 · Lingkaran emas di bawah Lumi dihapus dari papan RoboRules. Bayangan kaki dan panah arah tetap terlihat.

21 Desember 2026 · RoboRules menghapus tombol Jeda saat program berjalan dan pembaruan sesi setiap 11 detik. Pilihan level membuka atau memperbarui sesi. Hasil dan bantuan tetap dicatat saat digunakan. Satu Langkah tetap menyediakan Lanjut.

21 Desember 2026 · [RoboRules](../engine/GAME_TEMPLATE.md) mendekatkan kamera saat Lumi jatuh dari papan atau masuk lubang. Lumi kembali dengan wajah murung dan petunjuk sebelum kamera kembali menampilkan papan. Jika langkah kurang, kamera turun sejajar wajah Lumi yang bingung dan menggaruk kepala, lalu kembali ke papan. Uji level 1 dengan 10 kali Maju lalu urungkan satu langkah dan jalankan lagi. Setelah server menerima kemenangan, kamera mendekat sesuai ukuran layar, Lumi mengangkat satu tangan di tengah bintang dan level berikutnya terbuka otomatis. Level 20 tetap menampilkan hasil akhir.

21 Desember 2026 · [Papan RoboRules](http://127.0.0.1:5173/dev/adventure/luna?world=coding-city&stage=robo-rules) memenuhi layar dengan jalur kristal pastel, langit berbintang, toolbar buram dan kartu perintah mengambang. Lumi memakai animasi jalan. Ketika gagal, Lumi menoleh ke pemain dengan ekspresi bingung dan petunjuk sesuai penyebabnya. Simulasi dan progres tetap sama.

21 Desember 2026 · [RoboRules](http://127.0.0.1:5173/dev/adventure/luna?world=coding-city&stage=robo-rules) menampilkan seluruh 20 level dalam satu jalur berkelok tanpa pergantian halaman. Bintang emas menandai level yang telah selesai berdasarkan `roboBest`. Hadiah dan aturan progres tetap sama. Setiap baris berisi lima level di desktop dan dua di layar kecil.

21 Desember 2026 · [Peta Petualangan](http://127.0.0.1:5173/dev/adventure/luna) menampilkan enam pulau dalam satu baris tanpa garis penghubung, bilah gulir atau kontrol kamera. Geser atau gunakan panah untuk memindahkan Lumi sampai ke kedua ujung. Satu klik membuka aktivitas pulau. Mode gerakan terbatas meniadakan lompatan. [Coding City](http://127.0.0.1:5173/dev/adventure/luna?world=coding-city) memakai deretan yang sama. RoboRules langsung membuka pilihan level, tiga game lain masih terkunci.

## 20 Desember 2026 · [Phase 11A](PHASE_11A_REPORT.md)

- Coding City menawarkan RoboRules, editor blok, 20 level, papan 3D dan alternatif 2D. Eco Pipeline, Laser Bounce dan Scale Balance hanya kartu Coming Soon.
- Menutup sesi lama saat dibaca dan menolak sesi baru robot-1. Progres dan ledger lama tetap ada. Tidak ada migrasi aktif.

## 20 Desember 2026 · Karakter per akun

- Editor terintegrasi dengan tambah dan edit profil uji. Nama panggilan dan desain disimpan bersama. Tidak ada lagi tautan Coba editor karakter atau pilihan nama tetap. Data lama di tab tidak diunggah otomatis.
- 20 Desember 2026 WIB · MariaDB development `luminova` di `10.12.120.58` memiliki 19 tabel. Migrasi 000003 CreateAvatars dan 000004 CreateLearning selesai pada batch 3. Keempat migrasi tercatat. Jangan mengulang migrasi.

## 20 Desember 2026 · Akses uji lokal (riwayat sebelum sinkronisasi)

- Kartu profil menampilkan karakter lebih besar, tombol edit terpisah di dalam kartu dan sapaan berdasarkan nama saat hover atau fokus keyboard. Gerakan memakai klip Wave Lumi dalam WebP transparan. Mode gerak terbatas tetap menampilkan sapaan.

- Tambah dan edit profil sintetis dari ruang keluarga. Pilihan nama fiktif, avatar dan bahasa berlaku di tab yang sama. Tombol pengaturan profil orang tua kini berlabel Edit Profil Anak.

- Menyediakan profil latihan Luna dan Sora bagi akun terverifikasi yang menunggu pemeriksaan wali. Profil anak nyata tetap terkunci. Progres latihan terpisah dari data keluarga.

## 19 Desember 2026 · Phase 11 · Enam dunia

- Membuka lima portal baru dengan 15 level, objek 3D dan panel permainan ID/EN. Menjaga Kebun Lentera dan ledger yang sama. Menambah validasi katalog, interpreter empat arah, E09 dan [pengujian lintas dunia](PHASE_11_REPORT.md).

## 19 Desember 2026 · Phase 10 · Kebun Lentera

- Menghubungkan peta dengan tiga level matching, evaluasi server, bantuan, jeda, pemulihan, ringkasan dan satu bintang. Menambahkan migrasi aditif teruji di SQLite serta [pemeriksaan karakter dan efek](PHASE_10_VISUAL_QA.md). [Batas penggunaan](PHASE_10_REPORT.md).

## 19 Desember 2026 · Phase 09 · Peta petualangan

- Menambahkan peta 3D dan kartu dunia, HUD, portal Color Kingdom dan pratinjau Kebun Lentera dengan pemeriksaan konteks profil. [Laporan](PHASE_09_REPORT.md).

## 19 Desember 2026 · Phase 08 · Avatar Lumi

- Menambahkan editor 3D, katalog terbatas, validasi kepemilikan dan versi avatar per profil. [Laporan](PHASE_08_REPORT.md).

## 19 Desember 2026 · Phase 07 · Pengelolaan keluarga

- Menambahkan profil dan pengaturan independen, gerbang wali, consent, aktivasi, batas sesi dan permintaan hapus. Migrasi aditif development tercatat. [Laporan dan batas akses](PHASE_07_REPORT.md).

## 19 Desember 2026 · Phase 06 · Dua metode masuk

- Menerapkan satu migrasi aditif pada skema development kosong. Menambahkan [akun permanen](../architecture/AUTHENTICATION_SYSTEM.md), login email, penautan eksplisit, verifikasi, pemulihan, pembatasan dan pencabutan sesi.
- Memperbarui dialog ID/EN, tes dan [bukti Phase 06](PHASE_06_REPORT.md). Google dan SMTP eksternal belum diaktifkan. Akses keluarga tetap tertutup.

## 19 Desember 2026 · Progres pengembangan

- Menambahkan [ringkasan Phase 00–15](PROGRESS.md#progres-pengembangan-per-fase) beserta hasil yang dapat diperiksa dan syarat penerimaan tiap fase. [Serah terima](HANDOVER.md) membedakan bukti awal Google dari pemeriksaan terbaru akun email dan skema MariaDB.

## 19 Desember 2026 · Phase 06 · Implementasi awal Google

- Menghubungkan dialog masuk ID/EN ke sesi CI4, Google OIDC, verifikasi ulang akun yang sama dan logout lintas tab. Akses keluarga masih terkunci.
- Menambah pustaka verifikasi JWT, rancangan migrasi tiga tabel, uji terisolasi dan [laporan Phase 06](PHASE_06_REPORT.md). Database aktif hanya diperiksa dengan SELECT.

## 18 Desember 2026 · Tata kelola dan kontinuitas

- Menetapkan [tata kelola](../standards/DEVELOPMENT_GOVERNANCE.md), [SOP sesi](../standards/PROJECT_CONTINUITY.md) dan [panduan kontribusi](../../CONTRIBUTING.md) sesuai mandat D31. Menyelaraskan aturan operasional, orientasi proyek, progres dan [titik lanjut](HANDOVER.md).
- Menyediakan [tiga templat](../templates/), [dua instruksi siap pakai](../prompts/) dan `npm run verify:docs` untuk memeriksa dokumentasi secara baca-saja. Tidak ada perubahan aplikasi, aset, database atau urutan fase.

## 18 Desember 2026 · Serah terima proyek

- Menambahkan [HANDOVER](HANDOVER.md) dengan peta implementasi, bukti pengujian ulang, kondisi Git, batas penerimaan dan titik lanjut Phase 05. Koneksi MariaDB sempat gagal lalu pulih tanpa perubahan konfigurasi. Hasil awal dan uji ulang dicatat terpisah.
- Menyelaraskan aturan kontribusi, panduan menjalankan aplikasi, status, tautan roadmap dan [keputusan D30](DECISION_LOG.md). Perubahan terbatas pada dokumentasi. Tidak ada perubahan urutan fase, kode aplikasi, aset atau skema.

## 18 Desember 2026 · Phase 05 · Beranda

- Membuka `/` untuk pengunjung dan menjaga diagnostik di `/diagnostics` selama development. `/masuk` menjelaskan batas fitur.
- Menambahkan pembuka yang bisa dilewati, Lumi interaktif, peta enam dunia, jejak dan perayaan ilustratif, informasi keluarga serta gerbang senja. Mendukung ID/EN, suara opsional, keyboard, sentuhan, gambar cadangan dan pengaturan gerak.
- Memisahkan aset publik dari studio, menguji integritas paket, menambah [acuan visual, bukti pemulihan dan benchmark](PHASE_05_REPORT.md).

## 18 Desember 2026 · Phase 04 · Lumi

- Menambahkan generator Blender, rig, ekspresi, animasi, tiga LOD, validator dan [sistem karakter](../engine/CHARACTER_SYSTEM.md).
- Menambahkan empat halaman DEV, studi proporsi, integrasi ke pulau, konfigurasi JSON sintetis dan tes lokal. Memperbaiki pijakan, penutupan mata, arah tongkat, bayangan kedua aktor dan ruang untuk melompat di panggung sinematik.
- Melengkapi galeri dengan 51 gambar Blender, termasuk 13 pratinjau klip yang bisa dipilih.
- [Laporan](PHASE_04_REPORT.md) memisahkan capaian teruji dari batas visual dan performa. Tidak ada migrasi, rilis atau pekerjaan Phase 05.

## Phase 03 · Fondasi 3D yang diperiksa

Playground, The First Spark, kamera, rig lampu, partikel, audio, fisika Rapier dan profil grafis tersedia dalam perubahan lokal sebelumnya. Jeda kamera sinematik diperbaiki ketika mengintegrasikan Lumi.

## 16 Desember 2026 · Phase 02 · Creative Studio

- Menambahkan [sistem desain](../design/MASTER_DESIGN_SYSTEM.md), 86 komponen bersama, preferensi gerak dan grafis, cue suara, overlay dan HUD adaptif. Menyelaraskan dua aksen dunia dengan brief.
- Menambahkan tiga rute DEV, 25 bagian, 18 demo gerak dan 10 komposisi. Poster WebP internal dan SVG orisinal, tanpa aset karakter produksi.
- Menambahkan Motion, GSAP dan axe, uji perilaku serta baseline visual terkunci. Memperbaiki kontras hover, penempatan tooltip, fokus dan kontrol responsif. [Hasil uji](PHASE_02_REPORT.md) mencatat pemulihan koneksi baca-saja dan keterbatasan perangkat. Tidak ada perubahan database atau konfigurasi global.

## 15 Desember 2026 · Phase 01 · Identitas merek dan penamaan teknis

- Nama Game Educations berubah menjadi Luminova Learning Adventure. Verifikasi setelah PO memindahkan `/opt/homebrew/var/www/game-educations/` ke `/opt/homebrew/var/www/luminova/` menggunakan repositori yang sama.
- Tambahkan satu konfigurasi publik untuk nama, tagline, ekosistem, metadata browser dan manifest PWA. Pertahankan ikon bintang sementara, palet, tipografi dan tampilan diagnostik.
- Sinkronkan nama paket, lockfile melalui npm dan Composer, cookie, prefix, konfigurasi contoh serta metadata pipeline. Tidak ada perubahan versi dependency.
- Alihkan konfigurasi lokal dari `game_educations` ke `luminova` setelah kedua database terbukti kosong. Tidak ada migration, pemindahan data atau penghapusan database.
- Tambahkan uji identitas frontend, backend dan browser. Lihat [D17–D19](DECISION_LOG.md) dan [hasil verifikasi](PROGRESS.md).

## 15 Desember 2026 · Phase 01 · Technical Foundation

- Ditambahkan monorepo lokal, SPA React/Vite TypeScript, token dan font lokal, state, routing, API client serta halaman diagnostik development.
- Ditambahkan CI4 REST v1 dengan health dan status lokal, probe MariaDB read-only, pembatasan error, fondasi sesi dan ownership. Tidak ada perubahan schema atau data.
- Ditambahkan generator Blender dan validator GLB, R3F WebGL2, kontrol animasi, reduced motion, audio, pengujian dan script operasi lokal.
- Diperbaiki respons 404, durasi klip dari frame nol dan pengukuran HTTP sukses. Lihat [bukti pengujian](PROGRESS.md) dan [baseline](../standards/PERFORMANCE_BUDGET.md).

## 15 Desember 2026 · Phase 00 · Dokumentasi awal

- Dibuat aturan agen, panduan navigasi repositori dan pengecualian Git untuk konfigurasi privat, dependency serta produk antara.
- Disusun [blueprint](../architecture/PROJECT_BLUEPRINT.md), keputusan kompatibilitas, rancangan penyimpanan dan REST, desain terpadu, engine 3D, pipeline Blender, enam dunia, kurikulum, standar kualitas dan pelindungan anak.
- Diusulkan vertical slice Kebun Lentera dan [roadmap 16 fase](ROADMAP.md) dengan persetujuan terpisah pada setiap batas fase.
- Dicatat [hasil pemeriksaan dan keterbatasan](PROGRESS.md) serta [keputusan tertunda](DECISION_LOG.md). Tidak ada rilis aplikasi, instalasi, migration, aset produksi atau deployment.

Perubahan berikutnya ditambahkan per tanggal dan fase setelah dilakukan. Rencana masa depan tetap di roadmap.
